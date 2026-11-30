# Phase 1 · Foundations: tool calling, agents and Zod

*Weeks 1–2 · 30 Nov – 13 Dec 2026 · ~10 h. Write everything below in your own words.*

## Week 1 · Session A (Read · 1.5 h)

Read: Claude tool use overview (40 min, concepts only) · Gemini function calling (35 min) · Zod (15 min).

### Concept mapping

| Concept | Claude's name | Gemini's name |
|---|---|---|
| Tool definition |  **tools**: Each entry is an object with three fields: name, description, input_schema | **tools**: name, description, input_schema |
| Tool call (the model asks your code to run something) | **tool_use**, a block inside the response's content list, with fields `id`, `name` and `input`. | **tools**: `name`, `description`, `input_schema` |
| Tool result (you send the output back) | **tool_result**: it goes in a user-role message with fields tool_use_id and content | A tool_result content block in a user message: tool_use_id, content |
| How a result is matched to its call | the id | tool_use_id = the call's id |
| How you know the model wants a tool, not a final answer | response.functionCalls is non-empty (otherwise read response.text) | stop_reason: "tool_use" |

### Questions

**Who actually runs the function?**
My code does. The model only sends back a request: functionCall { id, name, args }. My app looks up the function by name, checks the args, runs it, and returns the output as a functionResponse

**Does the model receive your code, or only its description?**
Only the description: the name, the description and the parameters schema. It works like an OpenAPI spec, where the client sees the contract but never the code behind the endpoint

**What happens if the model asks for two functions in one turn?**
That's parallel function calling. response.functionCalls has two entries, each with its own id. Since they don't depend on each other, you can run both at once (Promise.all). Then you send both results back in one user turn, with one functionResponse part per call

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
