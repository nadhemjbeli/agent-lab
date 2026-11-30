# Phase 1 · Claude tool use: reading guide

Week 1, Session A (30 Nov 2026) · Source: [Claude: Tool use overview](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)

> Read this page for the **concepts** only. Its code uses Anthropic's Python SDK, and my code uses Gemini.
> My own notes and the Claude ↔ Gemini table stay in `notes/phase-01.md`.

## The core idea

It works like Gemini: Claude never runs my function. It reads the tool's name, description and schema.
When a tool would help, it returns a structured request. My code runs the function and sends the result
back, and then Claude answers.

```
me → Claude     user message + tools
Claude → me     stop_reason: "tool_use" + a tool_use block { id, name, input }
me              run my real function
me → Claude     tool_result block { tool_use_id, content }
Claude → me     final text answer
```

## The pieces

| Concept | Claude |
|---|---|
| Tool definition | An entry in `tools`: `name`, `description`, `input_schema` (JSON Schema: type, properties, required) |
| Tool call | A `tool_use` content block: `id` (starts with `toolu_`), `name`, `input` |
| Tool result | A `tool_result` content block in a `user` message: `tool_use_id`, `content` |
| Matching a result to its call | `tool_use_id` = the call's `id` |
| Model wants a tool, not a final answer | `stop_reason: "tool_use"` |
| Model's turn in history | `role: "assistant"` |

## One complete round trip (simplified)

**Request 1: me → Claude**

```json
{
  "tools": [{
    "name": "get_weather",
    "description": "Get the current weather in a given location",
    "input_schema": {
      "type": "object",
      "properties": {
        "location": { "type": "string", "description": "City and state, e.g. San Francisco, CA" }
      },
      "required": ["location"]
    }
  }],
  "messages": [{ "role": "user", "content": "What's the weather in San Francisco?" }]
}
```

**Response 1: Claude → me.** There's no answer yet, only a tool call.

```json
{
  "stop_reason": "tool_use",
  "content": [{
    "type": "tool_use", "id": "toolu_01A...", "name": "get_weather",
    "input": { "location": "San Francisco, CA" }
  }]
}
```

**My code:** `get_weather({ location: "San Francisco, CA" })` returns `"15°C, foggy"` (fake).

**Request 2: me → Claude.** The tools are the same, and `messages` now has 3 entries.

```json
[
  { "role": "user", "content": "What's the weather in San Francisco?" },
  { "role": "assistant", "content": [ "...Response 1's content, exactly as returned..." ] },
  { "role": "user", "content": [
      { "type": "tool_result", "tool_use_id": "toolu_01A...", "content": "15°C, foggy" }
  ]}
]
```

**Response 2: Claude → me.** A `text` block with the final answer.

The rule is the same as for Gemini: the API is stateless. I append the model's content **exactly as returned**, then
put the result in a `user` turn.

## Three kinds of tools (where the code runs)

| Kind | Who writes the schema | Who runs it | Examples |
|---|---|---|---|
| My own tools | Me | My code | `get_weather` |
| Anthropic-schema client tools | Anthropic (Claude is trained on it) | My code | bash, text editor, memory, computer use |
| Server tools | Anthropic | Anthropic's servers, so I send no `tool_result` | web search, web fetch, code execution |

In Phase 1 I only build the first kind. Gemini has the same idea with its built-in tools, such as Google Search.

## When Claude decides to use a tool

- The default `tool_choice` is `auto`. On each turn, Claude chooses between calling a tool and answering directly.
- It calls a tool when the request matches what a tool's **description** says it does, and the answer
  isn't already in the conversation. The description drives the decision.
- I can steer this with the system prompt (for example, "Use the tools to investigate before responding"),
  or force a call with `tool_choice` (options: `auto`, `any`, `tool`, `none`).
- **Missing info:** if the user didn't give a required value, Claude may fill one in instead of asking.
  The page says this behaviour is "not guaranteed". So never trust `input` blindly: validate it with Zod in Week 2.
- `strict: true` on a tool definition makes calls always match the schema.
- `disable_parallel_tool_use` limits Claude to one tool call per turn. So Claude can also make parallel calls.

## Cost: tools aren't free

Every request is billed for:

- the `tools` definitions (names, descriptions, schemas), on **every** request
- the `tool_use` and `tool_result` blocks in the history
- a hidden system prompt that the API adds when tools are present

This also applies to Gemini: more tools and a longer history mean more tokens per request. On the free
tier, that means hitting the limits sooner.

## Skip for now

- The code samples (Anthropic Python SDK; I code against Gemini)
- The tool runner (an automatic loop; the plan says to write the loop myself)
- Details of the Anthropic-schema tools and server tools
- MCP connector: Phase 5
- The numbers in the pricing table
- The "Next steps" links at the bottom: optional, not in the plan

## My turn (in `notes/phase-01.md`)

1. Fill in the Claude ↔ Gemini table using this note and `phase-01-gemini-function-calling.md`.
2. Answer in one line each:
   - What's the difference between a client tool and a server tool?
   - Why does adding 20 tools make *every* request more expensive, even when only one is used?
   - Name one thing that Claude makes more explicit than Gemini does.