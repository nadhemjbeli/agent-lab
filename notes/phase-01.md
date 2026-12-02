# Phase 1 · Foundations: tool calling, agents and Zod

*Weeks 1–2 · 30 Nov – 13 Dec 2026 · ~10 h. Write everything below in your own words.*

## Week 1 · Session A (Read · 1.5 h)

Read: Claude tool use overview (40 min, concepts only) · Gemini function calling (35 min) · Zod (15 min).

### Concept mapping

| Concept | Claude's name | Gemini's name |
|---|---|---|
| Tool definition | An entry in the request's `tools` list: `name`, `description`, `input_schema` |`tools: [{ functionDeclarations: [ … ] }]`, where each declaration has `name`, `description`, `parameters` |
| Tool call (the model asks your code to run something) | `tool_use`, a block inside the response's content list, with fields `id`, `name`, `input`, and `thoughtSignature` where it sits as a sibling of `functionCall` | `functionCall` part in the model's content, with `id`, `name`, `args`. The SDK collects them into `response.functionCalls`. |
| Tool result (you send the output back) | `tool_result`: it goes in a user-role message with fields `tool_use_id` and `content` | `functionResponse.id` equals `functionCall.id`, and the `name` must match too |
| How a result is matched to its call | `tool_result.tool_use_id` equals `tool_use.id` | `functionResponse.id` equals `functionCall.id`, and the `name` must match too |
| How you know the model wants a tool, not a final answer | `stop_reason` is `"tool_use"`, or `content` has a `tool_use` block | `response.functionCalls` is non-empty. Otherwise it's a final answer, so read `response.text`. |

### Questions

**Who actually runs the function?**
My code does. The model only sends back a request: functionCall { id, name, args }. My app looks up the function by name, checks the args, runs it, and returns the output as a functionResponse

**Does the model receive your code, or only its description?**
Only the description: the name, the description and the parameters schema. It works like an OpenAPI spec, where the client sees the contract but never the code behind the endpoint

**What happens if the model asks for two functions in one turn?**
That's parallel function calling. response.functionCalls has two entries, each with its own id. Since they don't depend on each other, you can run both at once (Promise.all). Then you send both results back in one user turn, with one functionResponse part per call

## Week 1 · Session B (Code along)

*A few lines per question, in your own words. Short is fine. In the Step 3 table, write the **prediction before you run** the experiment; that's the part that teaches the most.*

### Step 1 · Run the docs example (`src/phase1/playground.ts`)

**Where did I copy the example from, and what did I change in it?**
i copied the example code frome the README.md documentation, and i changed the code writing type before FunctionDeclaration because tsconfig: verbatimModuleSyntax, and recently i have put the hardcode model in .env

**What did `response.functionCalls` print? Which fields did I see?**
it printed
```json
[
  {
    name: 'controlLight',
    args: { colorTemperature: 'warm', brightness: 30 },
    id: 'call_5462884544227345271'
  }
]
```
as fields i see name, id and args, which has as fields colorTemperature and brightness

**What did the raw content (`candidates[0].content`) look like? Which `role`, and what is inside `parts`?**

it looked in json form, role is model and parts contains a list of one item which contains functionCall, thoughtSignature 

**Did my Gemini column match what I saw? Anything I got wrong or didn't expect?**

My Gemini column matched for id, name and args. One thing I didn't expect: the parts entry also contained thoughtSignature, which isn't in my table. It's hidden data that newer models attach to the call, and I should add it to the second row of the table.

### Step 2 · One round trip by hand

**What are the three entries I send in the second request? For each one: the role, and what it holds.**
the three entries are
* the question, and has a user role, holds just a question
* the tool call, and has a model role, holds the functionCall
* the tool result and has a user role, holds the result of controlLight, answering call id


**Why do I resend the model's own content in entry 2 instead of retyping it myself?**
1. **Why the history needs entry 2:** the model remembers nothing between requests. Without entry 2, my tool result would answer a call the model can't see.

2. **Why it must be the exact object returned, not a rebuilt one:** it contains more than name, id and args. It also has a thoughtSignature, which the SDK describes as "an opaque signature for the thought so it can be reused in subsequent requests". Rebuilding entry 2 from functionCalls loses it, and the plan warns that newer Gemini models can reject the next request when it's missing.

**What did the final request print?**
The final request printed the model's final answer: a parts entry with a text part saying it dimmed the lights to 30% with a warm colour temperature, role: 'model', and again a thoughtSignature. It was not a tool call, so the round trip worked: question → tool call → result → final text.

**What went wrong on the way (API errors, type errors, my own mistakes), and what did each one mean?**

503 UNAVAILABLE: Google's model was overloaded. It's temporary, so I waited and retried.
Placeholders (___) and content[0]: the blanks weren't real values, and content is a single object, not an array, so indexing it with [0] failed. The call's name and id come from response.functionCalls.
{ text: modelContent }: I wrapped a whole Content object inside a text part, where a string belongs. The fix was to use modelContent as the entry itself.
Model hard-coded in the script: changing GEMINI_MODEL in .env did nothing until I read it from the environment in the code.

### Step 3 · Change one thing

*For each experiment: predict first, run it, then write what happened and why you think so. The first four are the plan's; the last three are optional extras.*

| Experiment | My prediction | What happened | Why? |
|---|---|---|---|
| Mode `AUTO` | Still calls `controlLight`, because the sentence is clearly about lights. | `functionCalls` has `controlLight` with brightness around 30 and warm. | in `AUTO` the model decides. The request matches a declared function, so it picks it. |
| Mode `ANY` | Must call a function. | **Seen:** `controlLight, { brightness: 30, colorTemperature: 'warm' }`, with an `id`. | |
| Mode `NONE` | | | |
| A question that needs no tool | | | |
| The function returns an error message | | | |
| Delete the function's description | | | |
| *(optional)* Second request without `tools` | | | |
| *(optional)* Wrong `id` in the result | | | |
| *(optional)* Leave out entry 2 | | | |

**Which result surprised me most, and what did it teach me?**


### Step 4 · Zod drill

**My schema for `getWeather` args (a `city`, a `unit` enum, an optional `days`, with `.describe()` on each):**


**What does `.safeParse()` return for good, bad and missing input? How is it different from `.parse()`?**


**What does the error say when `city` is missing? Would that message help a model fix its own arguments?**


**What does `z.infer` give me, and why is it useful?**


### Session B wrap-up

**What is still unclear to me?**


**What confused me most this session? (This feeds the Phase 1 note at the end.)**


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
