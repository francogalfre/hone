# Design

The look and voice of the dashboard, the README and pull requests written by Hone. Read it before any UI, copy or README change.

## Principles

- **Evidence first.** Every screen answers "is my agent getting better, and why do you think so". Numbers come with the runs behind them.
- **Quiet.** Dark by default, one accent for pass and one for fail, no decoration.
- **One thing per screen.** Runs, one run, failure modes, proposals, calibration.

## Palette

| token | value | use |
| --- | --- | --- |
| `ink` | `#0B0B0F` | background |
| `paper` | `#F4F1EA` | text |
| `muted` | `#8A8A93` | secondary text |
| `pass` | `#4BE38A` | a passing score or a winning proposal, only |
| `fail` | `#FF5A4E` | a failing score or a regression, only |

No purple, gradients, glow or glassmorphism. Tokens live in `applications/dashboard/src/styles/global.css`. Components use the tokens, never hex values.

## Type

Geist Sans for the interface, Geist Mono for numbers, ids and code. Sentence case everywhere.

## Pull requests written by Hone

- Title: what changes, in plain words.
- Body: the failure mode, how many runs it hit, the change, the held out score before and after, the cases that still fail, links to example runs.
- No emoji, no hype.

## Voice

Short, plain and exact. "3 of 40 held out cases still fail" beats "almost perfect".
