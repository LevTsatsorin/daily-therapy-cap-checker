import { globalStyle, style } from '@vanilla-extract/css'

import { vars, wideScreen } from '@/report/styles/theme.css'

export const fileChoice = style({
  padding: '1rem',
  border: `1px solid ${vars.lineStrong}`,
  borderRadius: '6px',
  background: vars.surface,
  maxWidth: '65ch',
  '@media': { [wideScreen]: { maxWidth: 'none' } },
})

export const help = style({
  marginTop: '0.25rem',
})

globalStyle(`${fileChoice} label`, {
  display: 'block',
  marginTop: '0.75rem',
  fontWeight: '600',
})

export const input = style({
  display: 'block',
  maxWidth: '100%',
  marginTop: '0.375rem',
  font: 'inherit',
  fontSize: '0.9375rem',
  accentColor: vars.accent,
  selectors: {
    '&::file-selector-button': {
      marginRight: '0.75rem',
      padding: '0.4375rem 0.875rem',
      minHeight: '2.5rem',
      font: 'inherit',
      fontWeight: '600',
      color: vars.surface,
      background: vars.accent,
      border: '0',
      borderRadius: '6px',
      cursor: 'pointer',
    },
  },
})

export const stays = style({
  marginTop: '0.5rem',
  fontSize: '0.875rem',
  color: vars.muted,
})

export const columns = style({
  marginTop: '0.875rem',
  paddingTop: '0.75rem',
  borderTop: `1px solid ${vars.line}`,
})

globalStyle(`${columns} summary`, {
  width: 'fit-content',
  fontSize: '0.9375rem',
  fontWeight: '600',
  color: vars.accent,
  cursor: 'pointer',
})

globalStyle(`${columns} summary:hover`, {
  textDecoration: 'underline',
  textUnderlineOffset: '0.2em',
})

globalStyle(`${columns} p`, {
  marginTop: '0.375rem',
  fontSize: '0.875rem',
  color: vars.muted,
})

export const columnList = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(9rem, 1fr))',
  gap: '0.125rem 1rem',
  margin: '0.25rem 0 0',
  padding: '0',
  listStyle: 'none',
})

globalStyle(`${columnList} code`, {
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  fontSize: '0.875rem',
})
