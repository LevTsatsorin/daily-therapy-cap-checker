import { globalStyle, style } from '@vanilla-extract/css'

import { belowWideScreen, narrowScreen, vars, wideScreen } from '@/report/styles/theme.css'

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
  textAlign: 'left',
  color: vars.accent,
  cursor: 'pointer',
  selectors: {
    // An 11 px corner turned 45° spans about 16 px.
    '&::before': {
      content: "''",
      flexShrink: 0,
      width: '0.6875rem',
      height: '0.6875rem',
      margin: '0 0.125rem',
      borderRight: '2px solid currentColor',
      borderBottom: '2px solid currentColor',
      transform: 'translateX(-0.125rem) rotate(-45deg)',
    },
    '&[aria-expanded="true"]::before': { transform: 'translateY(-0.125rem) rotate(45deg)' },
  },
})

// Looks like the heading text it replaces, so the headers wrap as before.
export const sortButton = style({
  padding: '0',
  border: '0',
  background: 'none',
  font: 'inherit',
  color: 'inherit',
  textAlign: 'inherit',
  cursor: 'pointer',
  position: 'relative',
  selectors: { '&:hover': { color: vars.ink, textDecoration: 'underline' } },
})

// Sits in the cell padding after the last line, so headings wrap as before and nothing moves when the sorted column changes.
export const sortMark = style({
  position: 'absolute',
  left: '100%',
  bottom: '0',
  paddingLeft: '0.125rem',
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

globalStyle(`${table} > tbody${openDay} > ${dayRow}`, {
  background: vars.openRow,
  fontWeight: '600',
})

globalStyle(`${table} > thead > tr > th, ${table} > tbody > tr > td`, {
  padding: '0.5rem 0.75rem',
  textAlign: 'left',
  '@media': { [wideScreen]: { padding: '0.5rem 1rem' } },
})

globalStyle(`${table} > thead > tr > th`, {
  fontSize: '0.8125rem',
  fontWeight: '600',
  color: vars.muted,
  borderBottom: `1px solid ${vars.lineStrong}`,
  verticalAlign: 'bottom',
})

globalStyle(`${table} > thead > tr > th[aria-sort]`, {
  color: vars.ink,
})

globalStyle(`${table} > tbody + tbody`, {
  borderTop: `1px solid ${vars.line}`,
})

globalStyle(`${table} > tbody${openDay}, ${table} > tbody${openDay} + tbody`, {
  borderTop: `1px solid ${vars.lineStrong}`,
})

globalStyle(`${table} > * > tr > ${num}`, {
  textAlign: 'right',
})

// A width hint, never below the cell's content: the long headers wrap so dates and plans keep their line.
globalStyle(`${table} > thead > tr > th${num}`, {
  '@media': { [belowWideScreen]: { width: '6.5rem' } },
})

// Asks for the chevron and the date on one line; the column still narrows, and the date wraps, when the table needs the room.
globalStyle(`${table} > thead > tr > th:first-child`, {
  '@media': { [belowWideScreen]: { width: '11rem' } },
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
  whiteSpace: 'nowrap',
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
  padding: '0.75rem 0.75rem 1rem',
  '@media': { [wideScreen]: { padding: '0.75rem 1rem 1rem' }, [narrowScreen]: { flexBasis: '100%', minWidth: '0', padding: '0.75rem 0 0' } },
})

// The open day's panel takes the table's width instead of widening its columns.
globalStyle(`${detailCell} > *`, {
  width: '0',
  minWidth: '100%',
})

globalStyle(`${table} > tbody > tr > td:nth-child(2):not(${detailCell})`, {
  whiteSpace: 'nowrap',
})
