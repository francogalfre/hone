# Design

The look and voice of the dashboard, the README and pull requests written by Hone. Read it before any UI, copy or README change.

## Brand

The mark is the original PNG of a whetstone with the Dagaz rune, always shown as is on its transparent background, and the line is "Your agent gets sharper every night". Files, palette, type and rules live in [branding/README.md](../branding/README.md).

## Principles

- **Evidence first.** Every screen answers "is my agent getting better, and why do you think so". Numbers come with the runs behind them.
- **Clean and light.** A near white page, black text, headlines in two tones, black buttons, a lot of space. The stone is the only color.
- **Finished is not good.** A run that completed without an error is written in `muted`. Green is for a judge's pass.
- **One thing per screen.** Runs, one run, failure modes, proposals, calibration.

## Palette

| token | value | use |
| --- | --- | --- |
| `paper` | `#FAFAF7` | background |
| `ink` | `#0C0C0E` | text, primary buttons |
| `gray` | `#96969B` | second half of headlines, captions |
| `muted` | `#5F6064` | body text |
| `line` | `#DCDCD8` | borders |
| `ember` | `#F2752B` | rare highlight, never a score |
| `pass` | `#1F9D55` | a passing score or a winning proposal, only |
| `fail` | `#D93025` | a failing score or a regression, only |

No gradients, glow or glassmorphism. Tokens live in `applications/dashboard/src/styles/global.css`. Components use the tokens, never hex values.

## Type

Schibsted Grotesk for the interface and headlines, Fragment Mono for numbers, ids and code. Both from Google Fonts, loaded with `next/font`. Sentence case everywhere.

## Pull requests written by Hone

- Title: what changes, in plain words.
- Body: the failure mode, how many runs it hit, the change, the held out score before and after, the cases that still fail, links to example runs.
- No emoji, no hype.

## Voice

Short, plain and exact. "3 of 40 held out cases still fail" beats "almost perfect".
