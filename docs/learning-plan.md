# AI Engineering Learning Plan (v2, 28 Nov 2026)

Transcribed from `pdfs/AI_Engineering_Learning_Journey.pdf` (15 p.) and `pdfs/LangGraphJS_Learning_Roadmap.pdf` (5 p.). If this file and the PDFs disagree, the PDFs win; tell the user.

**Destination:** design, build and ship production AI agents in TypeScript: tool-using agents with **LangGraph**, connected to other tools through **MCP**, answering from the user's own documents with **RAG on Postgres**, measured with **evals**, deployed on **Cloud Run**. Runs on the **free Gemini API**. No ML math or model training.

**Profile:** web backend engineer, TypeScript-first, ~5 h/week, 11 phases, 31 weeks, ~155 h, 1 public capstone.

## Timeline (if starting Mon 30 Nov 2026)

| Phase | Name | Dates | Hours |
|---|---|---|---|
| 0 | Setup | before 30 Nov | 0.5 |
| 1 | Foundations | 30 Nov – 13 Dec | 10 |
| 2 | LangChain JS essentials | 14 – 20 Dec | 5 |
| 3 | LangGraph core | 21 Dec – 10 Jan | 15 |
| 4 | LangGraph in production | 11 – 31 Jan | 15 |
| 5 | MCP | 1 – 14 Feb | 10 |
| 6 | RAG on Postgres | 15 Feb – 7 Mar | 15 |
| 7 | Evals & observability | 8 – 21 Mar | 10 |
| 8 | Production LLM engineering | 22 Mar – 4 Apr | 10 |
| 9 | Python track | 5 – 11 Apr | 5 |
| 10 | Capstone project | 12 Apr – 9 May | 20 |
| 11 | System design & GCP cert | 10 May – 4 Jul | 40 |

Dates are a guide, not a deadline. If a week is missed, **move everything back a week rather than skipping a phase**. The order matters more than the dates.

## How: weekly rhythm (5 h)

- **Session A · 1.5 h** — read the phase's main resources; take notes in your own words.
- **Session B · 1.5 h** — code along with the docs: run every example and change one thing.
- **Session C · 2 h** — work on the phase's build exercise; push to GitHub.

### Rules of the journey

- Every phase ends with **something running**, not just pages read. The "Done when" line is the exit test.
- **One repository grows the whole way** (this repo, `agent-lab`); it becomes the capstone.
- **MUST** resources are the minimum; **OPTIONAL** are for spare time; **REFERENCE** are for looking things up, not reading cover to cover.
- **Write a short note at the end of each phase:** what was built, what was confusing, one thing to do differently.

## Model provider: Gemini API, free tier

- Use a **personal** key from Google AI Studio (personal Google account, **billing off** on that project). Never a work key.
- **Expect rate limits.** An agent makes several model calls per question; a `429` means wait a minute, then rerun. Phase 8 teaches retries with backoff.
- **Test data only.** Free-tier prompts may be used by Google to improve products. Never send private or work data.
- Anthropic and OpenAI pages stay in the plan for **concepts**; code is written against Gemini.
- **Backup:** Ollama with small open models on the laptop's RTX 4050 (6 GB VRAM, ~8B params max, weaker at tool calling). Only if the free tier doesn't work.

## Phase 0 · Setup (before Session A, ~30 min)

1. Get a free Gemini API key (Google AI Studio, personal account, no billing).
2. Create the repo (`agent-lab`): `git init`, `npm init -y`, `type=module`, install `@google/genai` + `zod`, dev-install `typescript tsx @types/node`, `npx tsc --init`, `.gitignore` with `node_modules` and `.env`, scripts `hello` and `agent` (`tsx --env-file=.env src/hello.ts` and `src/phase1/agent.ts`). Create the GitHub repo and push.
3. `.env` (never committed): `GEMINI_API_KEY=…`, `GEMINI_MODEL=…`. Commit a `.env.example` with the same two names and **empty values**.
4. Find `GEMINI_MODEL`: AI Studio "Get code" → JavaScript, or run `src/list-models.ts`. Pick a plain **Flash / Flash-Lite**; skip `image`, `tts`, `audio`, `live`, `embedding`; prefer stable IDs over `-preview`, `-exp`, `-latest`.
5. Smoke test `src/hello.ts` (`npm run hello`): a printed sentence means key, model and env loading work. `404` = wrong model ID; quota error = that model has no free quota, try another Flash; invalid key = check `.env`.
6. Create `notes/phase-01.md`; block three study slots a week (A, then B, then C).

## Stage 1 · Agent foundations

### Phase 1 · Foundations: tool calling, agents and Zod (weeks 1–2, 30 Nov – 13 Dec, ~10 h)

**Goal:** understand what an agent really does by building the core loop yourself, with no framework.

**Read**
- Claude: Tool use overview — MUST (concepts only, ignore its code) — https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview
- Gemini API: Function calling — MUST (the API you code against; use the JavaScript tab) — https://ai.google.dev/gemini-api/docs/function-calling
- Google Gen AI SDK for JS (`@google/genai`) — REFERENCE (tutorials using the older `@google/generative-ai` package are out of date) — https://github.com/googleapis/js-genai
- Anthropic: Building effective agents — MUST (week 2) — https://www.anthropic.com/research/building-effective-agents
- Zod docs — MUST (`z.object`, enums, arrays, `.optional()`, `.describe()`, `z.infer`) — https://zod.dev/
- OpenAI: Function calling — OPTIONAL — https://developers.openai.com/api/docs/guides/function-calling

**Build:** a Node/TypeScript script using `@google/genai`, no framework, two tools (a fake `getWeather` and a calculator), with this loop shape:

```
while (true) {
  const res = await llm.chat(messages, { tools });
  messages.push(res);
  if (!res.toolCalls?.length) break;        // final answer
  for (const call of res.toolCalls) {
    const result = await tools[call.name](call.args);
    messages.push({ role: "tool", id: call.id, content: result });
  }
}
```

The pseudocode works with any provider; Gemini uses different names for each piece, and working out the mapping is part of Week 1 Session A.

**Done when:** the script answers a question that needs two tool calls in a row, and you can explain tool definition vs. tool call vs. tool result.

#### Week 1 · 30 Nov – 6 Dec · one tool, end to end

**Session A · Read · 1.5 h**
- 40 min: Claude tool use overview (concepts only).
- 35 min: Gemini function calling — declaring functions, the step-by-step request/response flow, parallel and compositional calling, calling modes.
- 15 min: Zod — `z.object`, enums, arrays, `.optional()`, `.describe()`, `z.infer`.
- In `notes/phase-01.md`, fill in this table **yourself**:

| Concept | Claude's name | Gemini's name |
|---|---|---|
| Tool definition | | |
| Tool call (the model asks your code to run something) | | |
| Tool result (you send the output back) | | |
| How a result is matched to its call | | |
| How you know the model wants a tool, not a final answer | | |

- Then answer: Who actually runs the function? Does the model receive your code, or only its description? What happens if the model asks for two functions in one turn?

**Session B · Code along · 1.5 h**
1. Run the docs' JavaScript example in `src/phase1/playground.ts`. Print `response.functionCalls` and the raw model content: `JSON.stringify(response.candidates?.[0]?.content, null, 2)`. Study its shape.
2. Finish **one round trip by hand**: run the fake function yourself, send the result back, get the final text answer. Once, step by step, no loop.
3. **Change one thing** and note what happens: switch calling mode between `AUTO`, `ANY`, `NONE`; ask a question that needs no tool; make the function return an error message; delete its description.
4. **Zod drill (30 min):** schema for `getWeather` args with a `city`, a `unit` enum and an optional `days`, using `.describe()` on each field. Get its type with `z.infer`. Run `.safeParse()` on good, bad and missing args.

**Session C · Build · 2 h** — write `src/phase1/agent.ts`: the loop with **one** fake `getWeather` tool; you did one round trip by hand, now repeat until the model gives a final answer.
- Runs with `npm run agent "What's the weather in Tunis?"`.
- Logs show the tool call, then the tool result, then the final answer.
- Tools are looked up **by name in a map**, not with `if/else`.
- Hints from the plan (not the solution):
  - Your history is the `contents` array. **Append the model's content exactly as returned; don't rebuild it from `functionCalls`.** Newer Gemini models attach hidden data to function calls and can reject the next request if it's missing.
  - If the docs show an *automatic* function calling option, don't use it; writing the loop yourself is the point.
  - A loop with an LLM inside needs an exit besides "no more tool calls". What is it?
  - What should happen when the model asks for a function that isn't in your map?
  - Zod 4 can produce JSON Schema. Check whether Gemini's function declarations accept JSON Schema, so you write each schema once.
  - A `429` means you hit the per-minute limit. Wait a minute and rerun.
- **End of week 1:** `npm run agent` answers a weather question through one tool call with each step logged · the notes table is filled in · everything is pushed · paste the code to Claude for a review.

#### Week 2 · 7 – 13 Dec · two tools, chained calls

**Session A · Read · 1.5 h**
- 60 min: Anthropic, Building effective agents.
- 30 min: re-read the parallel and compositional calling parts of Gemini function calling.
- In your notes: each workflow pattern in one line with a backend example you know (a pipeline, a router, a fan-out job); which pattern your Phase 1 script is, and when a full agent is worth its extra cost and unpredictability.

**Session B · Code along · 1.5 h**
1. Run the docs' parallel and compositional calling examples. Log every turn and count the model calls per question.
2. Send a **Zod validation error back** to the model as a tool result and see whether it corrects its arguments on the next turn.
3. **Change one thing:** give two tools overlapping descriptions and see which one the model picks.

**Session C · Build · 2 h**
- Add a **calculator** tool.
- **Validate every tool's args with Zod** before running it. On failure, send the error back as the tool result instead of throwing.
- Make a question that needs **two calls in a row** work, e.g. "Is it warmer in Tunis or Paris, and by how many degrees?" (weather first, then the calculator).
- Handle an unknown tool, invalid args and too many iterations.
- Add a short README: how to run it and what the loop does. Push.
- Then ask Claude for the **Phase 1 exit check**, write the phase note and take the **5-question quiz**.

### Phase 2 · LangChain JS essentials (week 3, 14 – 20 Dec, ~5 h)

**Goal:** learn the model, message and tool building blocks LangGraph uses. Only these six pages; skip the rest of LangChain.

All under `https://docs.langchain.com/oss/javascript/langchain/`:

| Page | Take from it |
|---|---|
| `overview` | What LangChain is and how it relates to LangGraph |
| `install` | Core package + the Google Gemini provider package (`@langchain/google-genai` at time of writing; the page lists the current name) |
| `models` | Creating a chat model, `invoke`, `stream`, binding tools |
| `messages` | Human, AI, System and Tool messages |
| `tools` | The `tool()` helper with a Zod schema |
| `structured-output` | Typed JSON back from the model |

Also open the Google Gemini page among the chat-model integrations in the LangChain docs.

**Build:** rewrite the Phase 1 script with LangChain's Gemini chat model, `tool()` and message classes, and add one call that returns structured output validated by Zod.
**Done when:** you can bind a tool to a chat model and read the tool calls from its reply.

**Readiness check for LangGraph.** You can: explain what happens between a user message and the final answer in a tool-using agent · create a LangChain chat model for Gemini, bind a tool and read the tool calls · define a tool with a Zod schema and get typed structured output · say why your hand-written loop would break if the server restarted mid-run.

## Stage 2 · LangGraph.js

Mental model: **LangGraph is a workflow engine for LLM calls.** It runs the "call the model → run the tools it asks for → repeat" loop as a graph, adding saved state, crash recovery, human approval pauses and streaming. If you know job queues, state machines or sagas, you already know half of it.

### Phase 3 · LangGraph core: state, nodes and edges (weeks 4–6, 21 Dec – 10 Jan, ~15 h)

**Goal:** model an agent as a graph and understand how state flows through it.

All under `https://docs.langchain.com/oss/javascript/langgraph/`:

| Page | Level | Teaches |
|---|---|---|
| `overview` | MUST | What LangGraph is and when to use it |
| `quickstart` | MUST | First working graph |
| `thinking-in-graph-api` | MUST | Breaking a problem into state, nodes, edges |
| `graph-api` | MUST | State, reducers, nodes, edges, conditional edges, `Send`, `Command` |
| LangChain Academy: Intro to LangGraph (https://academy.langchain.com/courses/intro-to-langgraph) | OPTIONAL | Free video course, same concepts |
| `@langchain/langgraph` API reference (https://reference.langchain.com/javascript/langchain-langgraph) | REFERENCE | Exact signatures |

**Build:** rebuild Phase 1 as a `StateGraph` with a model node, a `ToolNode` and a conditional edge. Give it 2–3 tools that call free public APIs (e.g. weather, currency conversion). Keep test runs short: each graph run makes several model calls against free-tier limits.
**Done when:** you can draw your graph on paper and explain what each node reads from and writes to the state.

### Phase 4 · LangGraph in production: memory, approval, streaming (weeks 7–9, 11 – 31 Jan, ~15 h)

**Goal:** learn the features that make LangGraph worth using over a hand-written loop.

Under `…/langgraph/`: `persistence` (MUST: checkpoints, threads, resuming), `checkpointers` (MUST: in-memory for dev, Postgres for prod), `interrupts` (MUST: pause for approval and resume), `streaming` (MUST: tokens and progress to a UI). OPTIONAL: `…/langchain/agents` (ready-made agent built on LangGraph; read after you understand graphs).

**Build** (extend the graph in four steps):
1. in-memory checkpointer + a `thread_id` so a multi-turn conversation remembers earlier turns
2. an approval step with `interrupt()` before a "risky" tool, such as a fake "send email"
3. stream the output into a small Next.js page through a Route Handler
4. switch to a Postgres checkpointer, restart the server mid-run, and resume

**Done when:** a run survives a server restart and continues from where it stopped.

**Extra practice (from the LangGraph roadmap):** split one task across parallel workers, then combine results — practices `Send` and reducers.

## Stage 3 · Connect, ground and measure

### Phase 5 · MCP: Model Context Protocol (weeks 10–11, 1 – 14 Feb, ~10 h)

**Goal:** expose your own tools and data through MCP, and use them from LangGraph.

- MUST: What is MCP? — https://modelcontextprotocol.io/docs/getting-started/intro
- MUST: Architecture overview (tools, resources, prompts; stdio and HTTP transports) — https://modelcontextprotocol.io/docs/learn/architecture
- MUST: Build an MCP server (TypeScript version) — https://modelcontextprotocol.io/docs/develop/build-server
- MUST: Official MCP TypeScript SDK — https://github.com/modelcontextprotocol/typescript-sdk
- MUST: LangChain: Model Context Protocol — https://docs.langchain.com/oss/javascript/langchain/mcp
- REFERENCE: MCP specification — https://modelcontextprotocol.io/specification/latest

**Build:** a TypeScript MCP server exposing two tools and one resource from your project. Connect it to the LangGraph agent and to a desktop MCP client such as Claude Desktop.
**Done when:** the same server works from two different clients without code changes.

### Phase 6 · RAG on Postgres with pgvector (weeks 12–14, 15 Feb – 7 Mar, ~15 h)

**Goal:** make an agent answer from your own documents and cite them, using Postgres.

- MUST: Gemini API: Embeddings (task types for documents vs. queries; output size) — Gemini API docs → Embeddings (no URL checked)
- OPTIONAL: OpenAI: Vector embeddings — https://developers.openai.com/api/docs/guides/embeddings
- MUST: pgvector (querying, indexes HNSW vs. IVFFlat, hybrid search) — https://github.com/pgvector/pgvector
- MUST: pgvector-node — https://github.com/pgvector/pgvector-node
- MUST: LangChain: Build a semantic search engine (choose Google Gemini for embeddings) — https://docs.langchain.com/oss/javascript/langchain/knowledge-base
- MUST: LangGraph: Build a custom RAG agent — https://docs.langchain.com/oss/javascript/langgraph/agentic-rag
- OPTIONAL: Anthropic: Contextual retrieval — https://www.anthropic.com/research/contextual-retrieval
- REFERENCE: LangChain PGVectorStore integration — https://docs.langchain.com/oss/javascript/integrations/vectorstores/pgvector

**Build:** load the docs of a library you use into pgvector. Add hybrid search (vectors + Postgres full-text) and a RAG graph that answers questions and cites chunks.
- **Watch the vector size:** pgvector indexes `vector` up to 2,000 dimensions; Gemini embeddings can be larger by default. Request a smaller output size (e.g. 768) and use the **same model and size** for documents and queries.
- **Embed in batches** and pause between them to stay inside free-tier limits.

**Done when:** answers include their sources, and you can explain your choice of chunk size, vector size and index type.

### Phase 7 · Evals & observability (weeks 15–16, 8 – 21 Mar, ~10 h)

**Goal:** measure whether the agent is getting better or worse, and see exactly what happened in each run.

- MUST: Hamel Husain, Your AI Product Needs Evals — https://hamel.dev/blog/posts/evals/
- MUST: Claude: Define success criteria and build evaluations — https://platform.claude.com/docs/en/test-and-evaluate/develop-tests
- MUST: LangSmith Observability — https://docs.langchain.com/langsmith/observability
- MUST: LangSmith Evaluation — https://docs.langchain.com/langsmith/evaluation
- OPTIONAL: Langfuse — https://langfuse.com/docs
- OPTIONAL: OpenAI: Working with evals — https://developers.openai.com/api/docs/guides/evals

**Build:** a test set of ~30 questions for the RAG agent with expected answers or criteria. Score automatically with simple checks plus an LLM-as-judge (a Gemini model can judge), and trace every run. **Run the suite in small batches**: 30 questions + a judge call each is 60+ requests, enough to hit free-tier limits.
**Done when:** a change to a prompt or to chunking produces a clear before/after score.

### Phase 8 · Production LLM engineering (weeks 17–18, 22 Mar – 4 Apr, ~10 h)

**Goal:** make agents cheap, fast, reliable and safe enough for real users.

- MUST: Anthropic: Effective context engineering for AI agents — https://www.anthropic.com/research/effective-context-engineering-for-ai-agents
- MUST: Anthropic: Writing effective tools for agents — https://www.anthropic.com/research/writing-tools-for-agents
- MUST: OWASP Top 10 for LLM Applications — https://genai.owasp.org/llm-top-10/
- MUST: Gemini API: Context caching (find which kinds your free-tier model supports first) — Gemini API docs → Context caching
- MUST: Gemini API: Rate limits (RPM, TPM, RPD — the errors your retries must handle) — Gemini API docs → Rate limits
- OPTIONAL: Claude: Prompt caching — https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- OPTIONAL: OpenAI: Rate limits (exponential backoff) — https://developers.openai.com/api/docs/guides/rate-limits
- OPTIONAL: Claude: Prompt engineering overview — https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview
- OPTIONAL: BullMQ — https://docs.bullmq.io/
- OPTIONAL: Google Cloud Tasks — https://docs.cloud.google.com/tasks/docs

**Build:** harden the agent: caching where the model supports it + retries with backoff + a per-user rate limit · log tokens of every run and what it would cost at paid-tier prices · move long runs into a queue worker · try a prompt-injection attack against your own agent and fix what you find.
**Done when:** you know the tokens and paid-tier cost of each request, and the agent keeps working when the provider returns `429`.

## Stage 4 · Broaden and ship

### Phase 9 · Python track (week 19, 5 – 11 Apr, ~5 h)

**Goal:** keep Python ready alongside TypeScript. Mostly syntax; you know the concepts.

- MUST: LangGraph (Python) overview — https://docs.langchain.com/oss/python/langgraph/overview
- REFERENCE: FastAPI — https://fastapi.tiangolo.com/
- REFERENCE: Pydantic (Python's Zod) — https://pydantic.dev/docs/validation/latest/get-started/

**Build:** port the Phase 3 agent to LangGraph Python behind a FastAPI endpoint, same Gemini key via LangChain's Google provider package for Python.
**Done when:** the same graph runs in both languages and you can list the main API differences.

### Phase 10 · Capstone: a deployed, public AI agent (weeks 20–23, 12 Apr – 9 May, ~20 h)

**Goal:** one finished project you can show anyone, e.g. a document Q&A agent for a technical documentation set.

| Component | Uses | From phase |
|---|---|---|
| Agent graph with tools and human approval | LangGraph.js, `interrupt()` | 3–4 |
| Answers grounded in documents, with sources | pgvector, hybrid search, Gemini embeddings | 6 |
| Tools exposed to other AI apps | An MCP server | 5 |
| Quality you can measure | Eval suite and tracing | 7 |
| Cost, retries, security, background jobs | Caching, backoff, queue, injection tests | 8 |
| Durable runs and a streaming UI | Postgres checkpointer, Next.js | 4 |
| Deployed on the cloud | Cloud Run + Postgres, API key in Secret Manager | — |

REFERENCE: Cloud Run documentation — https://docs.cloud.google.com/run/docs

**Ship it:** a public GitHub repo with a clear README, an architecture diagram, setup steps, eval scores, and a short demo video or live URL. A public URL spends free-tier quota, so put the Phase 8 per-user rate limit in front of it, or show a demo video instead.
**Done when:** someone who has never seen the project can understand it from the README and try it.

### Phase 11 · System design & GCP certification (weeks 24–31, 10 May – 4 Jul, ~40 h)

**Goal:** strengthen the foundations everything runs on (queues, caching, scaling, data systems) and get a certificate for the cloud you use.

- MUST: The System Design Primer — https://github.com/donnemartin/system-design-primer
- OPTIONAL: *Designing Data-Intensive Applications*, Martin Kleppmann (O'Reilly)
- MUST: Google Cloud Professional Cloud Developer certification (start from the exam guide) — https://cloud.google.com/learn/certification/cloud-developer

**Build:** a design document for scaling the capstone to many users and tenants: queues, caching, database load and cost limits.
**Done when:** you have passed the exam, or booked it with the exam guide fully covered.

## Deliberately not on this path

- ML math, model training, fine-tuning, PyTorch (that is ML engineering, a different career).
- Python data-science libraries (pandas, scikit-learn) beyond what a project needs.
- Chasing every new agent framework; once LangGraph is understood, others take days.
- LangChain chains/LCEL, retrievers and document loaders (until RAG phase needs them); Deep Agents and LangSmith until the basics are solid (LangSmith comes in Phase 7).

## Appendix A · LangGraph cheat sheet

- **StateGraph**: a graph whose nodes read and write one shared state object.
- **State schema**: shape of that state, defined with `StateSchema` or a Zod object (older tutorials use `Annotation.Root`).
- **Node**: async function; receives the state and returns a *partial* update.
- **Reducer**: decides how an update merges into a field (e.g. messages are appended, not replaced).
- **Edge / conditional edge**: a fixed next step, or a function that picks the next node. `START` and `END` mark entry and exit.
- **compile()**: turns the builder into a runnable graph; the checkpointer is passed here.
- **invoke() / stream()**: run the graph and get the final state, or stream updates as they happen.
- **Checkpointer + thread_id**: saves state after every step; `thread_id` identifies one conversation/run so it can be resumed.
- **interrupt()**: pauses inside a node; resume with `new Command({ resume: value })`.
- **Command**: lets a node update state and choose the next node in one return.
- **Send**: runs a node many times with different inputs (fan-out / map-reduce).
- **ToolNode / toolsCondition**: prebuilt node that runs the requested tools + routing that decides whether to run tools or finish.
- The reference marks `createReactAgent` as **deprecated**; a tutorial using it is probably out of date.

| LangGraph | Backend equivalent |
|---|---|
| StateGraph, nodes, edges | State machine / workflow pipeline |
| State + reducers | Redux reducers: each node returns a partial update that gets merged |
| Conditional edges, Command | Routing logic, a `switch` on current state |
| Checkpointer + thread_id | Persisted workflow state, a saga or event-sourced aggregate |
| interrupt() | A job paused until someone approves it |
| stream() | Async iterators, Server-Sent Events |

## Appendix B · Key terms (phases 5–8)

- **MCP server / client / host**: a server offers tools, resources and prompts; a client connects to one server; the host is the app the user works in (IDE, chat app, your agent) and runs the clients.
- **Embedding**: a list of numbers representing the meaning of a text; similar meanings get close vectors.
- **Embedding dimensions**: length of that list; must match the pgvector column and limits which index types you can use.
- **Chunking**: splitting documents into smaller pieces before embedding; chunk size affects answer quality.
- **Hybrid search**: vector (meaning) search + keyword search, so exact terms like error codes aren't missed.
- **Reranking**: second pass that re-orders retrieved chunks by relevance before sending them to the model.
- **HNSW / IVFFlat**: the two pgvector index types for fast vector search on large tables.
- **Eval / test set**: fixed inputs with expected answers or criteria, used to score every version of the agent.
- **LLM-as-judge**: a model grades another model's answers against written criteria.
- **Trace**: a recorded run showing every step: model calls, tool calls, inputs, outputs, timing, cost.
- **Prompt / context caching**: reuse work on a repeated prompt prefix to cut cost and latency (Gemini calls it context caching).
- **Rate limit / 429**: provider cap on requests or tokens per minute or day; wait, then retry with backoff.
- **Prompt injection**: text hidden in user input or retrieved content that tries to override the agent's instructions.

## Appendix C · Why the JavaScript version (so you can answer "why not Python?")

For JS/TS: fits the existing web stack · existing services become tools directly · type safety end to end with Zod · streaming to React/Next.js is first-class · agents are mostly I/O-bound, which Node handles well · deploys wherever JS runs · whole team can maintain it · concepts transfer to Python.
Honest trade-offs: Python gets features and tutorials first; the wider AI ecosystem (own models, embeddings, data analysis) is bigger in Python; for simple one-shot LLM features a plain SDK is lighter, and LangGraph pays off for long-running, stateful or human-approved workflows.

## Notes on freshness

- Pages without a URL in the PDFs (Gemini embeddings, context caching, rate limits, LangChain's Gemini integration) were **not link-checked**; open them from the named docs site.
- Library APIs move fast (`@google/genai`, `@langchain/*`, `@langchain/langgraph`). Before asserting an API detail, check the current docs rather than relying on memory.
