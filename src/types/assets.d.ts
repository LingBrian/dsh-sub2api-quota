/**
 * Ambient module declarations for the build's asset loaders.
 *
 * The client bundle imports its stylesheet as text (`loader: { '.css': 'text' }`
 * in `scripts/build.mjs`) and injects it from an owned effect, so TypeScript
 * sees a string rather than a CSS module object.
 */

declare module '*.css' {
  const content: string
  export default content
}
