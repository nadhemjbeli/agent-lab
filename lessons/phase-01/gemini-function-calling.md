# Phase 1 · Gemini function calling: reading guide

Week 1, Session A (30 Nov 2026) · Source: [Gemini API: Function calling](https://ai.google.dev/gemini-api/docs/function-calling)

> Reference notes for re-reading. My own notes and the concept table stay in `notes/phase-01.md`.

## Before reading

- The docs page has a version dropdown under the title. Use **generateContent API**, not "Interactions API".
  The plan's code (`generateContent`, `response.functionCalls`, the `contents` array) is written for generateContent.
- The examples hardcode `model: 'gemini-4-hydrogen'`. Use `process.env.GEMINI_MODEL` instead.

## The core idea

The model never runs my code. It only sees a description of each function. When it decides a function
would help, it replies with "call X with these arguments" instead of text. My code runs the function and
sends the result back, and then the model writes the final answer.

```
me → model     prompt + function declarations
model → me     functionCall { id, name, args }        ← no text answer yet
me             run my real function
me → model     functionResponse { id, name, response }
model → me     final text answer
```

Docs sections: "How function calling works" and Steps 1–4.

## The pieces

| Concept | Gemini (generateContent) |
|---|---|
| Tool definition | Function declaration: `name`, `description`, `parameters` (OpenAPI subset: type, properties, enum, required), passed in `config.tools[].functionDeclarations` |
| Tool call | `response.functionCalls`, each with `id`, `name`, `args` |
| Tool result | `functionResponse` part `{ id, name, response }`, sent in a `role: "user"` turn |
| Matching result to call | the `id` |
| Model wants a tool, not a final answer | `response.functionCalls` is non-empty (otherwise read `response.text`) |

The model decides from the **description**, so it matters more than the name.

## History: the detail that matters most

- The API is stateless: every request resends the whole conversation in `contents`.
- After a function call, push `response.candidates[0].content` (the model's turn **exactly as returned**),
  then a `role: "user"` turn with the `functionResponse`.
- The model's turn carries a hidden **thought signature** that newer models need on the next request.
  Rebuilding the turn by hand drops it.

Don't copy two things from the JavaScript loop in the docs' "Compositional function calling" section:

1. It rebuilds the model turn from `functionCall` instead of pushing `candidates[0].content`, so the signature is lost.
2. It only handles `functionCalls[0]`, so it breaks when the model asks for several calls at once.

## Parallel vs. compositional

- **Parallel:** several calls in **one** response because they don't depend on each other
  (disco ball, music and lights). Run them all and send all the results back in one turn, each with its `id`.
  Keeping the same order is the safe choice.
- **Compositional:** calls **in sequence** because the second needs the first one's result
  (weather, then thermostat). This is why the agent needs a loop, not one round trip.

## Calling modes

Set in `config.toolConfig.functionCallingConfig.mode`:

| Mode | Behaviour |
|---|---|
| `AUTO` (default) | Model chooses between text and a function call |
| `ANY` | Must call a function; `allowedFunctionNames` limits which ones |
| `NONE` | No calls, as if no tools were sent |
| `VALIDATED` | Like AUTO, but makes calls follow the schema |

To think about in Session B: what does `ANY` do inside a loop that waits for a text answer?

## Skim

Best practices:

- Write clear descriptions and use enums instead of free text.
- Keep it to about 10–20 tools.
- Use a low temperature.
- Return errors as results so the model can react to them (needed in Week 2).

## Skip for now

- Automatic function calling (Python-only; the plan says to write the loop myself)
- Multi-tool use with Google Search, multimodal and file responses, structured output, streaming,
  schema simplification and the Live API
- MCP section: comes back in Phase 5

## To answer in my own words (in `notes/phase-01.md`)

- Who actually runs the function?
- Does the model receive my code, or only its description?
- What happens if the model asks for two functions in one turn?