# Phase 1 · Foundations: tool calling, agents and Zod

*Weeks 1–2 · 30 Nov – 13 Dec 2026 · ~10 h. Write everything below in your own words.*

## Week 1 · Session A (Read · 1.5 h)

Read: Claude tool use overview (40 min, concepts only) · Gemini function calling (35 min) · Zod (15 min).

### Concept mapping

| Concept | Claude's name | Gemini's name |
|---|---|---|
| Tool definition | | |
| Tool call (the model asks your code to run something) | | |
| Tool result (you send the output back) | | |
| How a result is matched to its call | | |
| How you know the model wants a tool, not a final answer | | |

### Questions

**Who actually runs the function?**


**Does the model receive your code, or only its description?**


**What happens if the model asks for two functions in one turn?**


## Week 1 · Session B (Code along)

*What I ran, what I changed, what happened (AUTO / ANY / NONE, no-tool question, error result, deleted description):*


## Week 1 · Session C (Build)

*What I built, what broke, what I'd do differently:*


## Week 2 · Session A (Read)

*Each workflow pattern in one line, with a backend example I know:*

- Prompt chaining:
- Routing:
- Parallelization:
- Orchestrator-workers:
- Evaluator-optimizer:

*Which pattern is my Phase 1 script, and when is a full agent worth its extra cost and unpredictability?*


## Week 2 · Session B (Code along)

*Model calls per question (parallel and compositional examples):*


*What the model did with a Zod validation error sent back as a tool result:*


*Which tool it picked when two descriptions overlapped:*


## Week 2 · Session C (Build)

*What I built, what broke, what I'd do differently:*


## Phase 1 note (end of phase)

**What I built:**


**What confused me:**


**One thing I'd do differently:**


## Exit check

- [ ] My script answers a question that needs two tool calls in a row.
- [ ] I can explain tool definition vs. tool call vs. tool result.
- [ ] Phase 1 exit check with Claude
- [ ] 5-question quiz
