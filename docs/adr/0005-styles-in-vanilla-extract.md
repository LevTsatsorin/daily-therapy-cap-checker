---
status: accepted
date: 2026-12-11
---

# 0005. Styles are written in vanilla-extract

## Context and problem

The screen has four components and one theme. Styles started as one plain CSS file, then CSS Modules. Class names and theme variables were strings that TypeScript could not check: a misspelt class or variable failed silently in the browser.

## Criteria (weight, sum = 100)

| Criterion | Weight |
|---|---|
| Class and variable names checked at build time | 35 |
| No styling code shipped to the browser | 30 |
| Works with the build already chosen (Vite 8, Vitest) | 25 |
| Cost to adopt and learn | 10 |

## Options

1. One plain CSS file.
2. CSS Modules.
3. vanilla-extract: styles in `*.css.ts`, compiled to static CSS at build time.
4. A runtime CSS-in-JS library.

## Matrix (score 1–5 × weight)

| Criterion | Weight | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Names checked | 35 | 1 | 2 | 5 | 4 |
| Nothing shipped | 30 | 5 | 5 | 5 | 1 |
| Works with the build | 25 | 5 | 5 | 4 | 4 |
| Cost to adopt | 10 | 5 | 4 | 3 | 3 |
| **Total** | 100 | 360 | 385 | **455** | 300 |

## Decision

Option 3. Styles live in `src/report/styles/*.css.ts`, one file per component, imported by name. Theme variables are a typed contract in `styles/theme.css.ts`. `@vanilla-extract/vite-plugin` 5 supports Vite 5 to 8, and Vitest reads the same Vite config.

## Consequences

- Gain: a wrong class or theme variable is a type error caught by `pnpm verify`. The built page changed by zero pixels at 1280 and 375 px wide, and the JavaScript bundle did not grow.
- Lose: two more build dependencies, and rules for elements inside a component are written as `globalStyle` calls, which read less directly than CSS.
- Revisit when: the plugin lags behind a Vite major version we need. The fallback is CSS Modules; the generated CSS is plain and can be copied back.
