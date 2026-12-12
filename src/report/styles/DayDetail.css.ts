import { globalStyle, style } from '@vanilla-extract/css'

import { narrowScreen, vars, visuallyHidden, wideScreen } from '@/report/styles/theme.css'

export const action = style({
  maxWidth: '65ch',
})

export const sessions = style({
  width: '100%',
  marginTop: '0.75rem',
  borderCollapse: 'collapse',
  border: `1px solid ${vars.line}`,
  background: vars.surface,
  fontSize: '0.875rem',
  fontVariantNumeric: 'tabular-nums',
  '@media': { [narrowScreen]: { display: 'block' } },
})

export const countedTime = style({})

export const notCounted = style({
  color: vars.muted,
  textWrap: 'pretty',
})

// Set while Escape has hidden the reason.
export const DISMISSED = 'data-dismissed'

export const notCountedMark = style({
  position: 'relative',
  cursor: 'help',
  selectors: {
    // A bridge up to the reason, so the pointer can move onto it.
    '&::after': { content: "''", position: 'absolute', right: '0', bottom: '100%', width: '100%', height: '0.375rem' },
  },
  '@media': { [narrowScreen]: { cursor: 'auto' } },
})

// A dotted underline says there is more on hover; the cards show it instead.
export const notCountedShort = style({
  textDecorationLine: 'underline',
  textDecorationStyle: 'dotted',
  textUnderlineOffset: '0.2em',
  '@media': { [narrowScreen]: { display: 'none' } },
})

// Above the mark and anchored to its right edge: the column is the right-most one, and above it is room inside the panel.
export const notCountedTip = style({
  display: 'none',
  position: 'absolute',
  right: '0',
  bottom: 'calc(100% + 0.375rem)',
  zIndex: 1,
  width: 'max-content',
  maxWidth: '16rem',
  padding: '0.375rem 0.625rem',
  borderRadius: '6px',
  background: vars.ink,
  color: vars.surface,
  fontSize: '0.8125rem',
  lineHeight: '1.4',
  textAlign: 'left',
  whiteSpace: 'normal',
})

globalStyle(`${notCountedMark}:is(:hover, :focus-visible):not([${DISMISSED}]) > ${notCountedTip}`, {
  '@media': { [`not all and ${narrowScreen}`]: { display: 'block' } },
})

export const notCountedFull = style([
  visuallyHidden,
  { '@media': { [narrowScreen]: { position: 'static', width: 'auto', height: 'auto', overflow: 'visible', clipPath: 'none', whiteSpace: 'normal' } } },
])

globalStyle(`${sessions} caption`, {
  captionSide: 'top',
  padding: '0 0 0.375rem',
  textAlign: 'left',
  fontWeight: '600',
  color: vars.muted,
  '@media': { [narrowScreen]: { display: 'block', padding: '0.5rem 0.75rem 0' } },
})

globalStyle(`${sessions} th, ${sessions} td`, {
  padding: '0.375rem 0.5rem',
  textAlign: 'left',
  verticalAlign: 'top',
  '@media': { [wideScreen]: { padding: '0.375rem 0.75rem' } },
})

globalStyle(`${sessions} ${countedTime}`, {
  textAlign: 'right',
  '@media': { [narrowScreen]: { textAlign: 'left' } },
})

globalStyle(`${sessions} thead th`, {
  verticalAlign: 'bottom',
  fontSize: '0.8125rem',
  fontWeight: '600',
  color: vars.muted,
  borderBottom: `1px solid ${vars.lineStrong}`,
})

globalStyle(`${sessions} tbody tr + tr`, {
  borderTop: `1px solid ${vars.line}`,
})

globalStyle(`${sessions} td:nth-child(3), ${sessions} td:nth-child(4)`, {
  whiteSpace: 'nowrap',
})

globalStyle(`${sessions} tfoot tr:first-child`, {
  borderTop: `1px solid ${vars.lineStrong}`,
})

globalStyle(`${sessions} tfoot th`, {
  textAlign: 'right',
  fontWeight: '400',
  color: vars.muted,
})

globalStyle(`${sessions} tfoot tr:first-child > *`, {
  paddingTop: '0.5rem',
})

globalStyle(`${sessions} tfoot tr:last-child > *`, {
  paddingBottom: '0.5rem',
  fontWeight: '600',
  color: vars.ink,
})

globalStyle(`${sessions} tfoot tr:not(:first-child) > *`, {
  paddingTop: '0.125rem',
})

globalStyle(`${sessions} tfoot tr:not(:last-child) > *`, {
  paddingBottom: '0.125rem',
})

globalStyle(`${sessions} tfoot td`, {
  whiteSpace: 'nowrap',
})

// The time over the cap is the result of the subtraction above it: a rule over its value.
globalStyle(`${sessions} tfoot tr:last-child > *`, {
  paddingTop: '0.375rem',
})

globalStyle(`${sessions} tfoot tr:last-child > td`, {
  position: 'relative',
})

globalStyle(`${sessions} tfoot tr:last-child > td::before`, {
  content: "''",
  position: 'absolute',
  top: '0',
  right: '0.5rem',
  width: '6rem',
  borderTop: `1px solid ${vars.ink}`,
  '@media': { [wideScreen]: { right: '0.75rem' }, [narrowScreen]: { right: '0' } },
})

globalStyle(`${sessions} tfoot tr:nth-last-child(2) > *`, {
  paddingBottom: '0.375rem',
})

globalStyle(`${sessions} thead`, {
  '@media': {
    [narrowScreen]: {
      position: 'absolute',
      width: '1px',
      height: '1px',
      overflow: 'hidden',
      clipPath: 'inset(50%)',
      whiteSpace: 'nowrap',
    },
  },
})

globalStyle(`${sessions} tbody, ${sessions} tfoot`, {
  '@media': { [narrowScreen]: { display: 'block' } },
})

globalStyle(`${sessions} tbody tr`, {
  '@media': {
    [narrowScreen]: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '0.125rem 1rem',
      padding: '0.5rem 0.75rem',
    },
  },
})

globalStyle(`${sessions} tfoot tr`, {
  '@media': {
    [narrowScreen]: {
      display: 'flex',
      justifyContent: 'space-between',
      gap: '1rem',
      padding: '0 0.75rem',
    },
  },
})

globalStyle(`${sessions} td, ${sessions} tfoot th`, {
  '@media': { [narrowScreen]: { padding: '0', whiteSpace: 'normal' } },
})

globalStyle(`${sessions} tbody td:first-child, ${sessions} tbody td:nth-child(2), ${sessions} tbody td:nth-child(n + 5)`, {
  '@media': { [narrowScreen]: { flexBasis: '100%' } },
})

globalStyle(`${sessions} tbody td:first-child`, {
  '@media': { [narrowScreen]: { fontWeight: '600' } },
})

globalStyle(`${sessions} td[data-label]::before`, {
  '@media': {
    [narrowScreen]: {
      content: "attr(data-label) / ''",
      marginRight: '0.375rem',
      color: vars.muted,
    },
  },
})
