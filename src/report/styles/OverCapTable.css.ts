import { globalStyle, style } from '@vanilla-extract/css'

import { narrowScreen, vars } from '@/report/styles/theme.css'

export const scroll = style({
  marginTop: '1.5rem',
  maxWidth: '100%',
  overflowX: 'auto',
  border: `1px solid ${vars.line}`,
  borderRadius: '6px',
  background: vars.surface,
})

export const table = style({
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: '0.9375rem',
  fontVariantNumeric: 'tabular-nums',
})

export const num = style({})

globalStyle(`${table} caption`, {
  captionSide: 'top',
  padding: '0.75rem 1rem',
  textAlign: 'left',
  fontWeight: '600',
  borderBottom: `1px solid ${vars.line}`,
})

globalStyle(`${table} th, ${table} td`, {
  padding: '0.5rem 1rem',
  textAlign: 'left',
  whiteSpace: 'nowrap',
})

globalStyle(`${table} thead th`, {
  fontSize: '0.8125rem',
  fontWeight: '600',
  color: vars.muted,
  borderBottom: `1px solid ${vars.lineStrong}`,
  verticalAlign: 'bottom',
})

globalStyle(`${table} tbody tr:nth-child(even)`, {
  background: vars.stripe,
})

globalStyle(`${table} tbody tr:hover`, {
  background: vars.accentWash,
})

globalStyle(`${table} ${num}`, {
  textAlign: 'right',
})

globalStyle(`${table}, ${table} caption, ${table} tbody, ${table} tr, ${table} td`, {
  '@media': { [narrowScreen]: { display: 'block' } },
})

globalStyle(`${table} thead`, {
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

globalStyle(`${table} caption`, {
  '@media': { [narrowScreen]: { padding: '0.75rem 0.875rem' } },
})

globalStyle(`${table} tbody tr`, {
  '@media': {
    [narrowScreen]: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '0.125rem 0.75rem',
      padding: '0.625rem 0.875rem',
    },
  },
})

globalStyle(`${table} tbody tr + tr`, {
  '@media': { [narrowScreen]: { borderTop: `1px solid ${vars.line}` } },
})

globalStyle(`${table} td`, {
  '@media': { [narrowScreen]: { padding: '0', whiteSpace: 'normal' } },
})

globalStyle(`${table} td:first-child`, {
  '@media': { [narrowScreen]: { fontWeight: '600' } },
})

globalStyle(`${table} td${num}`, {
  '@media': {
    [narrowScreen]: {
      flexBasis: '100%',
      display: 'flex',
      justifyContent: 'space-between',
      gap: '1rem',
    },
  },
})

globalStyle(`${table} td${num}::before`, {
  '@media': {
    [narrowScreen]: {
      content: "attr(data-label) / ''",
      color: vars.muted,
    },
  },
})
