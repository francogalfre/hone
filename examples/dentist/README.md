# Dentist example

A small appointment agent for a dental clinic, built with the AI SDK and instrumented with `@hone/sdk`. It carries one known bug on purpose: asked to reschedule, it books a second appointment and keeps the first one.

It is the demo: Hone should find the bug in the traces, turn it into test cases, propose a fix, prove it on held out cases and open the pull request.

Status: not built yet.
