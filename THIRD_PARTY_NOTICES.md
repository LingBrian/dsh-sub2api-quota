# Third-party notices

`dsh-sub2api-quota` ships two built files. `lib/index.js` inlines one
third-party library so the published package has no runtime dependencies; the
browser bundle `lib/client.js` inlines none — it requests `react` from the
DeepSeek Harness shell's own module table.

## Inlined into `lib/index.js`

### Schemastery

- Package: `@deepseek-ai/schemastery` 3.19.0
- Copyright (c) 2019-present Shigma
- License: MIT
- Use here: the plugin's configuration schema (all fields declared
  `.volatile()`), which the DSH settings service projects into a live form.

```
MIT License

Copyright (c) 2019-present Shigma

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Cosmokit

`@deepseek-ai/schemastery` depends on `@deepseek-ai/cosmokit`, which is inlined
with it.

- Package: `@deepseek-ai/cosmokit` 1.9.0
- Copyright (c) 2019-present Shigma
- License: MIT (same text as above)

## Peer-provided, not shipped

`react` is a peer of the DeepSeek Harness browser shell. The plugin's browser
bundle calls `require('react')` against the shell's frozen module table and
never bundles a second copy.

## Artwork

`icon.svg`, `docs/preview.svg`, and the inline SVG glyphs in
`src/client/components/icons.tsx` were drawn for this project and are covered by
the repository's MIT license.
