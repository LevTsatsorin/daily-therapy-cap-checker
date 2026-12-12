import { createGlobalTheme, globalStyle, style } from '@vanilla-extract/css'

export const narrowScreen = '(max-width: 40rem)'

export const wideScreen = '(min-width: 64rem)'

export const belowWideScreen = '(width < 64rem)'

export const vars = createGlobalTheme(':root', {
  paper: '#f6f6f3',
  surface: '#ffffff',
  hover: '#f3f4f1',
  ink: '#1b1f23',
  muted: '#4f565e',
  line: '#d8dad5',
  lineStrong: '#b9bcb5',
  accent: '#1d5a85',
  accentWash: '#e6eef4',
  openRow: '#d5e2ec',
  selection: '#cfe0ec',
  accentLine: '#c4d5e2',
  warning: '#a15c00',
  warningWash: '#fdf4e4',
  error: '#b42318',
  errorWash: '#fdeceb',
  codeChip: 'rgba(27, 31, 35, 0.08)',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
})

globalStyle(':root', {
  colorScheme: 'light',
  fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  fontSize: '100%',
  lineHeight: '1.5',
  color: vars.ink,
  background: vars.paper,
  WebkitTextSizeAdjust: '100%',
  textSizeAdjust: '100%',
})

globalStyle('*, *::before, *::after', {
  boxSizing: 'border-box',
})

globalStyle('body', {
  margin: '0',
})

globalStyle('::selection', {
  background: vars.selection,
  color: vars.ink,
})

globalStyle(':focus-visible', {
  outline: `2px solid ${vars.accent}`,
  outlineOffset: '2px',
})

globalStyle('h1, h2', {
  margin: '0',
  lineHeight: '1.25',
  textWrap: 'balance',
})

globalStyle('h1', {
  fontSize: '1.5rem',
  fontWeight: '650',
  letterSpacing: '-0.01em',
})

globalStyle('h2', {
  fontSize: '1.125rem',
  fontWeight: '650',
})

globalStyle('p', {
  margin: '0',
})

export const visuallyHidden = style({
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
})
