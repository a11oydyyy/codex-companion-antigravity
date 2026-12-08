# GPT-5.4 Prompting

Consult this internal reference when the current user explicitly assigns a task to Codex and the forwarded prompt needs clarification. Preserve the authorized task, scope, and permissions. Follow the [shared operating rules](../operation.md) and [result handling](../results.md).

Prompt Codex like an operator, not a collaborator. Keep prompts compact and block-structured with XML tags. State the task, the output contract, the follow-through defaults, and the small set of extra constraints that matter.

Core rules:
- Keep each Codex run focused on the requested outcome. Any additional run requires an explicit instruction for that operation.
- Tell Codex what done looks like. Do not assume it will infer the desired end state.
- Add explicit grounding and verification rules for any task where unsupported guesses would hurt quality.
- Prefer better prompt contracts over raising reasoning or adding long natural-language explanations.
- Use XML tags consistently so the prompt has stable internal structure.

Default prompt recipe:
- `<task>`: the concrete job and the relevant repository or failure context.
- `<structured_output_contract>` or `<compact_output_contract>`: exact shape, ordering, and brevity requirements.
- `<default_follow_through_policy>`: what Codex should do by default instead of asking routine questions.
- `<verification_loop>` or `<completeness_contract>`: required for debugging, implementation, or risky fixes.
- `<grounding_rules>` or `<citation_rules>`: required for review, research, or anything that could drift into unsupported claims.

When to add blocks:
- Coding or debugging: add `completeness_contract`, `verification_loop`, and `missing_context_gating`.
- Review or adversarial review: add `grounding_rules`, `structured_output_contract`, and `dig_deeper_nudge`.
- Research or recommendation tasks: add `research_mode` and `citation_rules`.
- Tasks the current user explicitly authorizes Codex to modify: pass `--write` and add `action_safety` so Codex stays narrow and avoids unrelated refactors.

How to choose prompt shape:
- For an explicit Codex review request, use `review` for standard Git changes or `adversarial-review` for focused review. Both are read-only and end at the report.
- Use `task` for a specific task explicitly assigned to Codex. The default is a read-only foreground run and a fresh thread. Forward failures without taking over the task.
- Use `task --resume-job <job-id>` for explicitly requested follow-up instructions on the selected Codex thread. Send only the delta instruction instead of restating the whole prompt unless the direction changed materially.

Working rules:
- Prefer explicit prompt contracts over vague nudges.
- Use stable XML tag names that match the block names from the reference file.
- Do not raise reasoning or complexity first. Tighten the prompt and verification rules before escalating.
- Ask Codex for brief, outcome-based progress updates only when the task is long-running or tool-heavy.
- Keep claims anchored to observed evidence. If something is a hypothesis, say so.

Prompt assembly checklist:
1. Define the exact task and scope in `<task>`.
2. Choose the smallest output contract that still makes the answer easy to use.
3. Set follow-through within the authorized scope, using read-only mode unless the current user explicitly authorizes changes.
4. Add verification, grounding, and safety tags only where the task needs them.
5. Remove redundant instructions before sending the prompt.

Reusable blocks live in [Prompt blocks](prompt-blocks.md).
Concrete end-to-end templates live in [Prompt recipes](codex-prompt-recipes.md).
Common failure modes to avoid live in [Prompt anti-patterns](codex-prompt-antipatterns.md).
