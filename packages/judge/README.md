# @hone/judge

Scorers that read a whole run (every message and tool call) and give it a label with a score from 0 to 1, a pass threshold and a written reason. Each scorer is a file. A sample of runs, 25 percent by default, is judged each night.

Calibration: before a scorer is trusted, the maintainer marks a few runs as pass or fail with a short critique, and the scorer must agree with them.

The optimizer can never change a scorer, a rubric or a test case.

Status: not built yet.
