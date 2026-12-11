import { globalStyle, style } from '@vanilla-extract/css'

import { vars } from '@/report/styles/theme.css'

export const fileChoice = style({
  marginTop: '1.25rem',
  padding: '1rem',
  border: `1px solid ${vars.lineStrong}`,
  borderRadius: '6px',
  background: vars.surface,
  maxWidth: '65ch',
})

export const help = style({
  marginTop: '0.25rem',
  color: vars.muted,
  overflowWrap: 'anywhere',
})

globalStyle(`${fileChoice} code`, {
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  fontSize: '0.875em',
  color: vars.ink,
})

globalStyle(`${fileChoice} label`, {
  display: 'block',
  marginTop: '0.875rem',
  fontWeight: '600',
})

export const input = style({
  display: 'block',
  maxWidth: '100%',
  marginTop: '0.25rem',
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

export const shown = style({
  marginTop: '0.875rem',
  padding: '0.625rem 0.875rem',
  border: `1px solid ${vars.accentLine}`,
  borderRadius: '6px',
  background: vars.accentWash,
  overflowWrap: 'anywhere',
})
