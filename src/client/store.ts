/**
 * Client-side view state shared by the floating ball, the hover card, the quick
 * settings, and the settings page.
 *
 * The store holds no secret: the Host's `UsageView` already contains only
 * browser-safe fields.
 */

import type { UsageView } from '../shared/types.ts'

/** Hover-card visibility. */
export type PanelMode = 'hidden' | 'hover' | 'pinned'

/** Ball top-left corner in viewport CSS pixels. */
export interface BallPosition {
  x: number
  y: number
}

/** Storage key for the dragged position (not a credential, not shared). */
export const POSITION_STORAGE_KEY = 'dsh-sub2api-quota.position.v1'

/** Immutable client snapshot. */
export interface ClientState {
  /** Latest Host view, or `null` before the first successful call. */
  view: UsageView | null
  /** Transport/RPC failure text, already sanitized. */
  error: string | null
  /** Whether an RPC call is in flight. */
  fetching: boolean
  /** Hover-card visibility. */
  panel: PanelMode
  /** Dragged position, or `null` for the default corner. */
  position: BallPosition | null
  /** Whether the card is showing the inline quick settings instead of quota rows. */
  quickSettings: boolean
  /** Last successful RPC timestamp (for "updated …" while a call is in flight). */
  viewAt: number | null
}

/** Observable store with a stable snapshot contract for React. */
export interface ClientStore {
  /** Current immutable snapshot. */
  getSnapshot(): ClientState
  /** Subscribe to replacements. */
  subscribe(listener: () => void): () => void
  /** Merge a partial change. */
  update(patch: Partial<ClientState>): void
  /** Persist and apply a dragged position. */
  setPosition(position: BallPosition): void
  /** Forget the stored position. */
  resetPosition(): void
  /** Read the stored position, ignoring unreadable storage. */
  readStoredPosition(): BallPosition | null
}

/**
 * Read the persisted position.
 *
 * @returns the position, or `null` when absent or unusable.
 */
export function readStoredPosition(): BallPosition | null {
  try {
    const raw = globalThis.localStorage?.getItem(POSITION_STORAGE_KEY)
    if (raw === null || raw === undefined) return null
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return null
    const record = parsed as Record<string, unknown>
    const x = record.x
    const y = record.y
    if (typeof x !== 'number' || typeof y !== 'number') return null
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null
    return { x, y }
  } catch {
    return null
  }
}

/**
 * Persist a position, ignoring blocked storage.
 *
 * @param position - the dragged position.
 */
function writeStoredPosition(position: BallPosition): void {
  try {
    globalThis.localStorage?.setItem(POSITION_STORAGE_KEY, JSON.stringify(position))
  } catch {
    // A blocked storage area only costs the position across reloads.
  }
}

/**
 * Remove the persisted position.
 */
function clearStoredPosition(): void {
  try {
    globalThis.localStorage?.removeItem(POSITION_STORAGE_KEY)
  } catch {
    // Ignore: nothing to clear.
  }
}

/**
 * Create the plugin's client store.
 *
 * @returns the store, seeded with any stored position.
 */
export function createStore(): ClientStore {
  let state: ClientState = {
    view: null,
    error: null,
    fetching: false,
    panel: 'hidden',
    position: readStoredPosition(),
    quickSettings: false,
    viewAt: null,
  }
  const listeners = new Set<() => void>()
  const emit = (): void => { for (const listener of [...listeners]) listener() }
  return {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    update(patch) {
      state = { ...state, ...patch }
      emit()
    },
    setPosition(position) {
      writeStoredPosition(position)
      state = { ...state, position }
      emit()
    },
    resetPosition() {
      clearStoredPosition()
      state = { ...state, position: null }
      emit()
    },
    readStoredPosition,
  }
}
