/**
 * Settings-namespace resolution.
 *
 * A bundle patch inserts its rows under the profile's `include` entry, so the
 * Loader id of a bundle row is `include:<row id>` rather than `<row id>`. The
 * settings service keys every form by that Loader id, and `ctx.configForms`
 * only answers for keys the Host actually serves — so the client reads the
 * served namespaces instead of assuming the row id.
 */

/** The row id this plugin's `cordis.patch.yml` inserts. */
export const ENTRY_ID = 'sub2api-quota'

/** One namespace row as the settings mirror exposes it. */
export interface SettingsNamespaceView {
  /** Loader entry id the form is keyed by. */
  ns: string
}

/** The describe view the picker reads. */
export interface SettingsDescribeView {
  /** Namespaces the Host currently serves. */
  namespaces?: readonly SettingsNamespaceView[]
}

/**
 * Choose the namespace that belongs to this plugin.
 *
 * Matching is exact first, then by the `<parent>:<row id>` shape a bundle patch
 * produces, so a profile that inserts the row directly still resolves.
 *
 * @param view - the describe mirror's snapshot view.
 * @returns the namespace, or `undefined` before the Host serves it.
 */
export function pickNamespace(view: SettingsDescribeView | undefined): string | undefined {
  const namespaces = view?.namespaces ?? []
  for (const entry of namespaces) {
    if (entry.ns === ENTRY_ID) return entry.ns
  }
  for (const entry of namespaces) {
    if (entry.ns.endsWith(`:${ENTRY_ID}`)) return entry.ns
  }
  return undefined
}
