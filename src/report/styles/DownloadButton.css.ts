import { style } from '@vanilla-extract/css'

import { vars } from '@/report/styles/theme.css'

// Secondary to the file choice: outlined, not filled.
export const downloadButton = style({
  minHeight: '2.5rem',
  padding: '0.4375rem 0.875rem',
  font: 'inherit',
  fontSize: '0.9375rem',
  fontWeight: '600',
  color: vars.accent,
  background: vars.surface,
  border: `1px solid ${vars.lineStrong}`,
  borderRadius: '6px',
  cursor: 'pointer',
  selectors: { '&:hover': { borderColor: vars.accent } },
})
