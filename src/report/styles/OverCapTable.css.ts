import { globalStyle, style } from '@vanilla-extract/css'

import { narrowScreen, vars, wideScreen } from '@/report/styles/theme.css'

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

export const dayButton = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.5rem',
  padding: '0',
  border: '0',
  background: 'none',
  font: 'inherit',
  color: vars.accent,
  textDecoration: 'underline',
  textUnderlineOffset: '0.2em',
  cursor: 'pointer',
  selectors: {
    '&::after': {
      content: "''",
      width: '0.4em',
      height: '0.4em',
      borderRight: '2px solid currentColor',
      borderBottom: '2px solid currentColor',
      transform: 'rotate(-45deg)',
    },
    '&[aria-expanded="true"]::after': { transform: 'rotate(45deg)' },
  },
})

export const detailCell = style({})

export const dayRow = style({
  cursor: 'pointer',
})

export const openDay = style({
  background: vars.accentWash,
})

globalStyle(`${table} > tbody:not(${openDay}) > ${dayRow}:hover`, {
  background: vars.hover,
})

globalStyle(`${table} > thead > tr > th, ${table} > tbody > tr > td`, {
  padding: '0.5rem 0.75rem',
  textAlign: 'left',
  whiteSpace: 'nowrap',
  '@media': { [wideScreen]: { padding: '0.5rem 1rem' } },
})

globalStyle(`${table} > thead > tr > th`, {
  whiteSpace: 'normal',
  fontSize: '0.8125rem',
  fontWeight: '600',
  color: vars.muted,
  borderBottom: `1px solid ${vars.lineStrong}`,
  verticalAlign: 'bottom',
})

globalStyle(`${table} > tbody + tbody`, {
  borderTop: `1px solid ${vars.line}`,
})

globalStyle(`${table} > * > tr > ${num}`, {
  textAlign: 'right',
})

globalStyle(`${table}, ${table} > tbody, ${table} > tbody > tr, ${table} > tbody > tr > td`, {
  '@media': { [narrowScreen]: { display: 'block' } },
})

globalStyle(`${table} > thead`, {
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

globalStyle(`${table} > tbody > tr`, {
  '@media': {
    [narrowScreen]: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '0.125rem 0.75rem',
      padding: '0.625rem 0.875rem',
    },
  },
})

globalStyle(`${table} > tbody > tr + tr`, {
  '@media': { [narrowScreen]: { paddingTop: '0' } },
})

globalStyle(`${table} > tbody > tr > td`, {
  '@media': { [narrowScreen]: { padding: '0', whiteSpace: 'normal' } },
})

globalStyle(`${table} > tbody > tr:first-child > td:first-child`, {
  '@media': { [narrowScreen]: { fontWeight: '600' } },
})

globalStyle(`${table} > tbody > tr > td${num}`, {
  '@media': {
    [narrowScreen]: {
      flexBasis: '100%',
      display: 'flex',
      justifyContent: 'space-between',
      gap: '1rem',
    },
  },
})

globalStyle(`${table} > tbody > tr > td${num}::before`, {
  '@media': {
    [narrowScreen]: {
      content: "attr(data-label) / ''",
      color: vars.muted,
    },
  },
})

globalStyle(`${table} > tbody > tr > td${detailCell}`, {
  padding: '0.25rem 0.75rem 1rem',
  whiteSpace: 'normal',
  '@media': { [wideScreen]: { padding: '0.25rem 1rem 1rem' }, [narrowScreen]: { flexBasis: '100%', minWidth: '0', padding: '0.5rem 0 0' } },
})
