import { globalStyle, style } from '@vanilla-extract/css'

import { vars, wideScreen } from '@/report/styles/theme.css'

export const rules = style({
  maxWidth: '65ch',
  '@media': { [wideScreen]: { maxWidth: 'none', paddingTop: 'calc(1rem + 1px)' } },
})

globalStyle(`${rules} h2`, {
  fontSize: '1rem',
})

globalStyle(`${rules} p`, {
  marginTop: '0.25rem',
})

globalStyle(`${rules} summary`, {
  width: 'fit-content',
  marginTop: '0.375rem',
  fontSize: '0.9375rem',
  fontWeight: '600',
  color: vars.accent,
  cursor: 'pointer',
})

globalStyle(`${rules} summary:hover`, {
  textDecoration: 'underline',
  textUnderlineOffset: '0.2em',
})

globalStyle(`${rules} ul`, {
  margin: '0.375rem 0 0',
  paddingLeft: '1.125rem',
  color: vars.muted,
})

globalStyle(`${rules} li + li`, {
  marginTop: '0.25rem',
})
