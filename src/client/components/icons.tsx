/**
 * Inline SVG artwork owned by this plugin: the identity mark and the two small
 * glyphs the card uses. All of them paint with `currentColor` so they follow the
 * active theme.
 */

import * as React from 'react'

/** Props of one icon. */
export interface IconProps {
  /** Square edge in pixels. */
  size?: number
  /** Extra class name. */
  className?: string
}

/**
 * The plugin's mark: a droplet inside a gauge ring, standing for "liquid level".
 *
 * @param props - size and class.
 * @returns the SVG element.
 */
export function QuotaMark({ size = 16, className }: IconProps): React.ReactElement {
  return React.createElement(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      'aria-hidden': true,
      className,
      focusable: false,
    },
    React.createElement('path', {
      d: 'M12 3.2c3.4 3.6 6.3 6.9 6.3 10.2A6.3 6.3 0 0 1 12 19.7a6.3 6.3 0 0 1-6.3-6.3C5.7 10.1 8.6 6.8 12 3.2Z',
      stroke: 'currentColor',
      strokeWidth: 1.5,
      strokeLinejoin: 'round',
    }),
    React.createElement('path', {
      d: 'M6.4 14.2c1.7-.9 3.2.9 5.6.9s3.9-1.8 5.6-.9',
      stroke: 'currentColor',
      strokeWidth: 1.5,
      strokeLinecap: 'round',
    }),
  )
}

/**
 * Refresh glyph: two arrows around a circle.
 *
 * @param props - size and class.
 * @returns the SVG element.
 */
export function RefreshIcon({ size = 14, className }: IconProps): React.ReactElement {
  return React.createElement(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      'aria-hidden': true,
      className,
      focusable: false,
    },
    React.createElement('path', {
      d: 'M20 12a8 8 0 1 1-2.6-5.9M20 4v4.6h-4.6',
      stroke: 'currentColor',
      strokeWidth: 1.8,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    }),
  )
}

/**
 * Settings glyph: a slider pair.
 *
 * @param props - size and class.
 * @returns the SVG element.
 */
export function SlidersIcon({ size = 14, className }: IconProps): React.ReactElement {
  return React.createElement(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      'aria-hidden': true,
      className,
      focusable: false,
    },
    React.createElement('path', {
      d: 'M4 7h9M17 7h3M4 17h3M11 17h9',
      stroke: 'currentColor',
      strokeWidth: 1.8,
      strokeLinecap: 'round',
    }),
    React.createElement('circle', { cx: 15, cy: 7, r: 2.2, stroke: 'currentColor', strokeWidth: 1.8 }),
    React.createElement('circle', { cx: 9, cy: 17, r: 2.2, stroke: 'currentColor', strokeWidth: 1.8 }),
  )
}

/**
 * Arrow glyph used by the settings page's external hint.
 *
 * @param props - size and class.
 * @returns the SVG element.
 */
export function ChevronIcon({ size = 14, className }: IconProps): React.ReactElement {
  return React.createElement(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      'aria-hidden': true,
      className,
      focusable: false,
    },
    React.createElement('path', {
      d: 'M9 6l6 6-6 6',
      stroke: 'currentColor',
      strokeWidth: 1.8,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    }),
  )
}

/**
 * The plugin icon shown by Plugin Manager, drawn as a data-URL-free SVG string
 * for the `settings.section.icon` slot.
 *
 * @param props - size, active state, and class.
 * @returns the SVG element.
 */
export function SectionIcon({ size = 18, active }: IconProps & { active?: boolean }): React.ReactElement {
  return React.createElement(
    'span',
    {
      className: 'sq-section-icon',
      style: { display: 'inline-flex', color: active === true ? 'currentColor' : 'inherit' },
    },
    React.createElement(QuotaMark, { size }),
  )
}
