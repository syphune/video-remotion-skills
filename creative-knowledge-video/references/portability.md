# Cross-agent operation

## Discovery and invocation
Install the entire `creative-knowledge-video/` directory in the host's documented skills directory, or supply the directory as project context. On hosts without skill discovery, explicitly instruct the agent to read SKILL.md and its referenced files. Resolve references relative to SKILL.md. The YAML frontmatter uses only name and description. OpenAI metadata may be ignored by other hosts. No proprietary tool names are required.

## Capability negotiation
At invocation, identify available filesystem, shell, network, browser, vision, audio/TTS and delegation capabilities. Use whatever host-native tools provide these capabilities, subject to permissions. Do not assume tools exist or attempt to bypass restrictions. If shell is unavailable, produce source as files or code blocks. If rendering is unavailable, deliver source plus exact commands. If network is unavailable, use supplied sources and label unverified claims or dependencies. If vision is unavailable, perform programmatic checks and report missing visual inspection. If TTS is unavailable, provide narration and estimated timings; do not claim audio exists.

## Single-agent or multi-agent
Single agent: run every role in SKILL.md sequentially, maintaining artifacts and doing a distinct critique pass. Multi-agent: delegate creative, production and critique roles if native delegation exists; do not require any specific delegation mechanism. Pass file paths and explicit acceptance criteria, not hidden conversational state. Keep one orchestrator responsible for final integration. Provide the novice critic only the actual teaching artifact and comprehension questions without answers. Keep expected answers with the orchestrator.

## Handoff contract
- Research/teaching -> creative: research.md (facts, sources, audience, misconception, objective, questions and expected answers).
- Creative -> production: concepts.md, storyboard.json, narration.txt; preserve chosen visual metaphor, causal mechanism and accuracy caveats.
- Production -> critic: runnable project, preview media when available, validation logs and known limitations.
- Critic -> orchestrator: QA.md with evidence, severity, corrective action and retest result. Route teaching failures back to creative; technical failures back to production.
- Orchestrator -> user: source, available video/audio, usage instructions and transparent validation status.

Use ordinary UTF-8 Markdown, JSON and portable React/TypeScript files. Never hardcode host-specific absolute paths, credentials or tool APIs into the generated project. Keep intermediate artifacts in the task workspace. Do not claim independent agents ran when roles were simulated by a single agent.

## Example invocation
Read creative-knowledge-video/SKILL.md and follow it end-to-end. Create a 60-second Vietnamese educational video explaining why GPU batching can improve throughput compared with separate requests. Invent competing teaching concepts, select the strongest, implement bespoke Remotion motion graphics, critique and revise. Deliver source and MP4 if rendering is supported.
