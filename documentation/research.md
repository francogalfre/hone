# Research

What others built and what papers found, read between 2026-12-23 and 2026-12-24. Facts here move fast: check the source before relying on one.

## Closest products

- **Warp Factories** ([article](https://www.warp.dev/blog/engineering-self-improving-software-factories), [scoring guide](https://www.warp.dev/blog/using-llm-as-a-judge-scoring-to-measure-your-software-factory)): scorers as files with labels from 0 to 1, a threshold and 25 percent sampling; a judge that reads the whole session; an agent every few hours that opens pull requests to skills with evidence. Judging costs about 3 percent of their tokens. They added code owners because improvement pull requests piled up. Closed and Warp only. Their scorers are MIT in [warpdotdev/common-skills](https://github.com/warpdotdev/common-skills).
- **NousResearch/hermes-agent-self-evolution**: evolves skills, tools and prompts and tests against held out tasks, for Hermes Agent only.
- **Braintrust Loop** proposes prompt changes. **Opik Agent Optimizer** is open source and includes GEPA. **Plurai** sells a self improving layer.

Hone's difference: any AI SDK agent, in production, on the user's own Vercel, and a replay on held out cases before every pull request.

## People and papers

- Hamel Husain, [critique shadowing](https://hamel.dev/blog/posts/llm-judge/index.html): one domain expert labels pass or fail with a written critique, the judge is calibrated against those labels. No 1 to 5 scales.
- Shreya Shankar et al., [Who Validates the Validators?](https://arxiv.org/abs/2404.12272): criteria drift. People find their criteria by grading real outputs, so rubrics must be editable.
- Lakshya Agrawal, Omar Khattab et al., [GEPA](https://arxiv.org/abs/2507.19457): reflective prompt evolution from traces.
- Self improving harness papers read for the plan: AutoSaddler, VERSE, HarnessEvolve, RACE, Improving the Improver (arXiv 2612.14010). The common warning: judge errors steer the optimizer wrong, so calibration comes before optimization.

## Not verified

- Whether Warp runs the change against cases before opening its pull request.
- Customer numbers for Plurai and Elu.
- Whether the `@hone` npm scope can be registered.
