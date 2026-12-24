// Shared design tokens for inline-styled pages.
// Every value resolves to a --ui-* CSS variable (see scss/_ui.scss),
// so pages follow the light/dark theme automatically.

const mix = (v, pct) => `color-mix(in srgb, var(${v}) ${pct}%, transparent)`

export const T = {
  // brand / primary (navy kept as an alias for the primary action colour)
  navy: 'var(--ui-primary)',
  navyMid: 'var(--ui-primary-hover)',
  navyLight: 'var(--ui-primary-hover)',
  blue: 'var(--ui-primary)',
  blueLight: 'var(--ui-primary-soft)',
  blueMid: mix('--ui-primary', 28),

  amber: 'var(--ui-warn)',
  amberLight: 'var(--ui-warn-soft)',
  amberMid: mix('--ui-warn', 35),
  amberBorder: mix('--ui-warn', 35),

  violet: 'var(--ui-violet)',
  violetLight: 'var(--ui-violet-soft)',
  violetMid: mix('--ui-violet', 30),

  // neutrals
  slate: 'var(--ui-slate)',
  slateLight: 'var(--ui-surface-2)',
  border: 'var(--ui-border)',
  borderHover: 'var(--ui-border-strong)',
  white: 'var(--ui-surface)',
  textPrimary: 'var(--ui-text)',
  textSecond: 'var(--ui-text-2)',
  textMuted: 'var(--ui-text-3)',

  // status
  danger: 'var(--ui-danger)',
  dangerLight: 'var(--ui-danger-soft)',
  dangerBorder: mix('--ui-danger', 30),
  success: 'var(--ui-success)',
  successLight: 'var(--ui-success-soft)',
  successMid: mix('--ui-success', 30),
  warn: 'var(--ui-warn)',
  warnLight: 'var(--ui-warn-soft)',
  warnBorder: mix('--ui-warn', 35),
}

/** Translucent version of any colour (hex or CSS var). `a` is a 2-digit hex alpha ('12') or 0–1. */
export const alpha = (color, a) => {
  const pct = typeof a === 'string' ? Math.round((parseInt(a, 16) / 255) * 100) : Math.round(a * 100)
  return `color-mix(in srgb, ${color} ${pct}%, transparent)`
}
