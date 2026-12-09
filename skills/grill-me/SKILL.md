---
name: grill-me
description: "Interview the user in rounds about a plan, decision or idea until every open question is settled, with a recommended answer for each, saved verbatim to the project's .agents/discussions/."
disable-model-invocation: true
---

# Grill me

Interview the user relentlessly until you reach a shared understanding. Map the problem as a **design tree**: every decision branches into the decisions that hang off it. Work the tree in **rounds**, asking the whole **frontier** (every decision whose prerequisites are already settled) at once. Do not act on the plan until the user confirms shared understanding.

## 1. Open or resume the discussion file

Save to `<project>/.agents/discussions/YYYY-MM-DD-<topic>.md` in the project that owns the discussion (no project → ask). Resume the file of an ongoing discussion; never overwrite an unrelated one. Tell the user the path.

The file holds the goal, agreed decisions, open questions, and a numbered Q&A history. Keep summaries apart from original answers; append corrections, never erase. Redact only secrets, with placeholders. No glossaries or ADRs.

**Done when:** the discussion file path is established, shared with the user, and ready for logging.

## 2. Compute the frontier and gather facts

Identify every decision whose prerequisites are settled: the questions you can ask _now_ without guessing at answers you have not heard yet. A question whose answer depends on another question still open in this round belongs to a _later_ round.

Finding _facts_ is your job, never the user's. When a frontier question needs a fact from the environment (filesystem, tools, etc.), dispatch a sub-agent to find it instead of asking the user; follow [delegation](references/delegation.md). Do not block on it: a running exploration is an unsettled prerequisite, so only downstream questions wait for the sub-agent to report while you ask the rest of the frontier now.

**Done when:** all current frontier decisions are listed, and any needed fact-finding sub-agents are dispatched without blocking unrelated questions.

## 3. Ask the frontier and log the round

The _decisions_ are the user's: number each frontier question, give your recommended answer, save each question with its choices and recommendation to the discussion file, and wait for the user's reply.

Prefer the harness's question tool, split into batches only when its limits require it. Defaults, dismissals, and timeouts are not answers. When the harness question tool is unavailable or unsupported, use this format:

```
❓ **Q1** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>

---

❓ **Q2** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>
```

**Done when:** every frontier question and its recommendation have been saved to the discussion file and presented to the user, and you have waited for their reply.

## 4. Record replies and advance the frontier

Save every reply **verbatim** before asking more or ending the turn, including the exact option text picked in a tool. Verify each save and report a failed write. Update agreed decisions and open questions after each reply; a suggestion is not a decision.

Each answered round reshapes the tree and unblocks dependent questions. Repeat steps 2–4 until the frontier is empty (every branch visited, nothing left silently assumed). Ask the user to confirm shared understanding, and record the final confirmation in the discussion file.

**Done when:** the frontier is empty, every reply and decision is saved verbatim and verified, and final confirmation is recorded.
