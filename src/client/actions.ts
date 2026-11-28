/**
 * Client actions shared by the ball, the hover card, the quick settings, and the
 * settings page.
 *
 * Configuration writes go through `ctx.configForms` (the official settings
 * transport: it owns the write queue, the revision fence, and the durable
 * profile patch). The credential value goes through the plugin's own Host RPC
 * because a secret must never enter the configuration document.
 */

import type {
  AdminView, ConnectionTestResult, KeyStatus, PublicConfig, UsageView,
} from '../shared/types.ts'
import { DEFAULT_BASE_URL, DEFAULT_CREDENTIAL_REF } from '../shared/types.ts'
import type { BallPosition, ClientStore, PanelMode } from './store.ts'
import { fallbackConfig, QuotaRpcError, type QuotaRpc } from './rpc.ts'

/** One profile as the settings form edits it. */
export interface ProfileDraft {
  id: string
  name: string
  baseUrl: string
  apiKeyRef: string
}

/** Snapshot of the settings form the client reads. */
export interface FormSnapshotLike {
  status: string
  value: unknown
  writable: boolean
}

/** The `configForms.get(entryId)` surface this plugin uses. */
export interface SettingsFormLike {
  getSnapshot(): FormSnapshotLike
  subscribe(listener: () => void): () => void
  set(field: string, value: unknown): Promise<boolean>
  mutate(ops: readonly PathOp[]): Promise<boolean>
}

/** One path-addressed settings write. */
export type PathOp =
  | { op: 'set'; path: string[]; value: unknown }
  | { op: 'unset'; path: string[] }

/** Actions handed to every client surface. */
export interface ClientActions {
  /** Read the cached view (refreshing only when the Host considers it due). */
  poll(): void
  /** Force a refresh. */
  refresh(): void
  /** Replace the hover-card mode. */
  setPanel(mode: PanelMode): void
  /** Pointer entered the ball or the card. */
  hoverEnter(): void
  /** Pointer left the ball or the card. */
  hoverLeave(): void
  /** Click on the ball: pin the card, or close a pinned one. */
  clickBall(): void
  /** Close the card and forget a pinned state. */
  closePanel(): void
  /** Show or hide the inline quick settings. */
  toggleQuickSettings(): void
  /** Apply a position without persisting it (live drag feedback). */
  moveTo(position: BallPosition): void
  /** Persist the position after a drag. */
  commitPosition(position: BallPosition): void
  /** Forget the stored position. */
  resetPosition(): void
  /** Write one volatile configuration field. */
  saveField(field: string, value: unknown): Promise<boolean>
  /** Replace the whole profile list. */
  saveProfiles(profiles: readonly ProfileDraft[]): Promise<boolean>
  /** Make one profile active. */
  setActiveProfile(id: string): Promise<boolean>
  /** Append a new profile and return the resulting list. */
  addProfile(): Promise<readonly ProfileDraft[] | null>
  /** Remove one profile, keeping the active id valid. */
  removeProfile(id: string): Promise<boolean>
  /** Store a credential value. */
  saveKey(ref: string, apiKey: string): Promise<KeyStatus>
  /** Remove a stored credential value. */
  clearKey(ref: string): Promise<KeyStatus>
  /** Test one profile. */
  test(profileId: string): Promise<ConnectionTestResult>
  /** Read the diagnostics view. */
  admin(): Promise<AdminView>
  /** Effective configuration (Host view, or defaults before the first answer). */
  config(): PublicConfig
  /** Whether the settings form exists in this client. */
  formAvailable(): boolean
  /** Whether the settings form accepts writes. */
  formWritable(): boolean
  /** Current form snapshot. */
  formSnapshot(): FormSnapshotLike
  /** Subscribe to form changes. */
  subscribeForm(listener: () => void): () => void
  /** Profiles as the form holds them, falling back to the Host view. */
  profiles(): readonly ProfileDraft[]
}

/** Inputs of {@link createActions}. */
export interface ActionsDeps {
  store: ClientStore
  rpc: QuotaRpc
  getForm: () => SettingsFormLike | undefined
  logger: { warn(...args: unknown[]): void }
  /** Delay before closing a hover card the pointer left. */
  hoverCloseDelayMs?: number
}

/** Default grace period for moving between the ball and the card. */
const HOVER_CLOSE_DELAY_MS = 180

/**
 * Normalize a profile list read from the form (which may be untyped JSON).
 *
 * @param value - raw form value.
 * @returns well-formed drafts.
 */
export function draftsOf(value: unknown): ProfileDraft[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((entry): ProfileDraft[] => {
    if (typeof entry !== 'object' || entry === null) return []
    const record = entry as Record<string, unknown>
    return [{
      id: typeof record.id === 'string' ? record.id : '',
      name: typeof record.name === 'string' ? record.name : 'Sub2API',
      baseUrl: typeof record.baseUrl === 'string' ? record.baseUrl : DEFAULT_BASE_URL,
      apiKeyRef: typeof record.apiKeyRef === 'string' ? record.apiKeyRef : DEFAULT_CREDENTIAL_REF,
    }]
  })
}

/**
 * Create the client actions.
 *
 * @param deps - store, RPC facade, and the settings-form accessor.
 * @returns the action surface.
 */
export function createActions(deps: ActionsDeps): ClientActions {
  const { store, rpc } = deps
  let hoverTimer: ReturnType<typeof setTimeout> | null = null

  const clearHoverTimer = (): void => {
    if (hoverTimer !== null) {
      clearTimeout(hoverTimer)
      hoverTimer = null
    }
  }

  const applyView = (view: UsageView): void => {
    store.update({ view, error: null, fetching: false, viewAt: Date.now() })
  }

  const fail = (error: unknown): void => {
    const message = error instanceof Error ? error.message : String(error)
    deps.logger.warn('sub2api-quota: %s', message)
    store.update({ error: message, fetching: false })
  }

  const poll = (): void => {
    store.update({ fetching: true })
    void rpc.usage().then(applyView).catch(fail)
  }

  const refresh = (): void => {
    store.update({ fetching: true })
    void rpc.refresh().then(applyView).catch(fail)
  }

  const formProfiles = (): readonly ProfileDraft[] => {
    const form = deps.getForm()
    if (form !== undefined) {
      const snapshot = form.getSnapshot()
      const value = snapshot.value
      if (typeof value === 'object' && value !== null) {
        const drafts = draftsOf((value as Record<string, unknown>).profiles)
        if (drafts.length > 0) return drafts
      }
    }
    const hostProfiles = store.getSnapshot().view?.config.profiles
    if (hostProfiles === undefined || hostProfiles.length === 0) return []
    return hostProfiles.map(profile => ({
      id: profile.id,
      name: profile.name,
      baseUrl: profile.baseUrl,
      apiKeyRef: profile.apiKeyRef,
    }))
  }

  const writeProfiles = async (profiles: readonly ProfileDraft[], activeId?: string): Promise<boolean> => {
    const form = deps.getForm()
    if (form === undefined) return false
    const ops: PathOp[] = [{ op: 'set', path: ['profiles'], value: profiles.map(profile => ({ ...profile })) }]
    if (activeId !== undefined) ops.push({ op: 'set', path: ['activeProfileId'], value: activeId })
    const ok = await form.mutate(ops)
    poll()
    return ok
  }

  return {
    poll,
    refresh,
    setPanel(mode) {
      clearHoverTimer()
      store.update({ panel: mode, quickSettings: mode === 'hidden' ? false : store.getSnapshot().quickSettings })
    },
    hoverEnter() {
      clearHoverTimer()
      if (store.getSnapshot().panel === 'hidden') store.update({ panel: 'hover' })
    },
    hoverLeave() {
      clearHoverTimer()
      if (store.getSnapshot().panel !== 'hover') return
      hoverTimer = setTimeout(() => {
        hoverTimer = null
        if (store.getSnapshot().panel === 'hover') store.update({ panel: 'hidden', quickSettings: false })
      }, deps.hoverCloseDelayMs ?? HOVER_CLOSE_DELAY_MS)
    },
    clickBall() {
      clearHoverTimer()
      const state = store.getSnapshot()
      if (state.panel === 'pinned') store.update({ panel: 'hidden', quickSettings: false })
      else store.update({ panel: 'pinned' })
    },
    closePanel() {
      clearHoverTimer()
      store.update({ panel: 'hidden', quickSettings: false })
    },
    toggleQuickSettings() {
      store.update({ quickSettings: !store.getSnapshot().quickSettings })
    },
    moveTo(position) {
      store.update({ position })
    },
    commitPosition(position) {
      store.setPosition(position)
    },
    resetPosition() {
      store.resetPosition()
    },
    async saveField(field, value) {
      const form = deps.getForm()
      if (form === undefined) return false
      const ok = await form.set(field, value)
      if (ok) poll()
      return ok
    },
    saveProfiles(profiles) {
      return writeProfiles(profiles)
    },
    setActiveProfile(id) {
      const form = deps.getForm()
      if (form === undefined) return Promise.resolve(false)
      return form.set('activeProfileId', id).then((ok) => {
        if (ok) refresh()
        return ok
      })
    },
    async addProfile() {
      const existing = formProfiles()
      const used = new Set(existing.map(profile => profile.id))
      let index = existing.length + 1
      while (used.has(`profile-${String(index)}`)) index += 1
      const draft: ProfileDraft = {
        id: `profile-${String(index)}`,
        name: `Sub2API ${String(index)}`,
        baseUrl: DEFAULT_BASE_URL,
        apiKeyRef: DEFAULT_CREDENTIAL_REF,
      }
      const next = [...existing, draft]
      const ok = await writeProfiles(next)
      return ok ? next : null
    },
    async removeProfile(id) {
      const existing = formProfiles()
      const next = existing.filter(profile => profile.id !== id)
      const activeId = store.getSnapshot().view?.config.activeProfileId
        ?? next[0]?.id
      const nextActive = next.some(profile => profile.id === activeId) ? activeId : next[0]?.id
      return writeProfiles(next, nextActive)
    },
    saveKey(ref, apiKey) {
      return rpc.setKey(ref, apiKey).then((key) => {
        store.update({ error: null })
        poll()
        return key
      })
    },
    clearKey(ref) {
      return rpc.clearKey(ref).then((key) => {
        poll()
        return key
      })
    },
    test(profileId) {
      return rpc.test(profileId)
    },
    admin() {
      return rpc.admin()
    },
    config() {
      return store.getSnapshot().view?.config ?? fallbackConfig()
    },
    formAvailable() {
      return deps.getForm() !== undefined
    },
    formWritable() {
      const form = deps.getForm()
      return form !== undefined && form.getSnapshot().writable !== false
    },
    formSnapshot() {
      const form = deps.getForm()
      return form?.getSnapshot() ?? { status: 'unavailable', value: undefined, writable: false }
    },
    subscribeForm(listener) {
      const form = deps.getForm()
      return form?.subscribe(listener) ?? (() => {})
    },
    profiles: formProfiles,
  }
}

/**
 * Whether an error is the Host's "not configured" answer.
 *
 * @param error - rejected value.
 * @returns true for a missing credential.
 */
export function isUnconfigured(error: unknown): boolean {
  return error instanceof QuotaRpcError && error.code === 'unconfigured'
}
