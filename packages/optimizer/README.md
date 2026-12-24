# @hone/optimizer

Proposes one change at a time to the agent's prompt, skills or tool descriptions, with GEPA from `@ax-llm/ax`. It reads the failing runs and the failure mode, writes a candidate and hands it to the replay.

It only touches files the user allowed. It never touches scorers, rubrics or test cases.

Status: not built yet.
