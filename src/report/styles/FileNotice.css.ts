import { globalStyle, style } from '@vanilla-extract/css'

import { vars } from '@/report/styles/theme.css'

export const notice = style({
  marginTop: '1rem',
  padding: '0.75rem 1rem',
  borderRadius: '6px',
  borderLeft: '4px solid',
  overflowWrap: 'anywhere',
})

export const kinds = {
  error: style({ borderColor: vars.error, background: vars.errorWash }),
  warning: style({ borderColor: vars.warning, background: vars.warningWash }),
}

globalStyle(`${notice} > :is(h2, h3)`, {
  margin: '0',
  fontSize: '1rem',
  fontWeight: '600',
  lineHeight: '1.4',
})

globalStyle(`${notice} > p`, {
  marginTop: '0.25rem',
})

// A chip behind file and column names; no vertical padding beyond the line gap, so lines keep their height and chips never touch.
globalStyle(`${notice} code`, {
  fontFamily: vars.mono,
  fontSize: '0.875em',
  padding: '0.0625em 0.3em',
  borderRadius: '3px',
  background: vars.codeChip,
  WebkitBoxDecorationBreak: 'clone',
  boxDecorationBreak: 'clone',
})

globalStyle(`${notice} ul`, {
  margin: '0.375rem 0 0',
  paddingLeft: '1.125rem',
  fontSize: '0.9375rem',
})

globalStyle(`${notice} summary`, {
  width: 'fit-content',
  marginTop: '0.375rem',
  fontSize: '0.9375rem',
  fontWeight: '600',
  color: vars.accent,
  cursor: 'pointer',
})
