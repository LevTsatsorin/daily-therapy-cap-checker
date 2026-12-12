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
  note: style({ borderColor: vars.lineStrong, background: vars.surface }),
}

globalStyle(`${notice} > p`, {
  fontWeight: '600',
  maxWidth: '65ch',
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
