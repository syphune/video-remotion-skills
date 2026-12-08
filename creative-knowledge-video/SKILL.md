---
name: creative-knowledge-video
description: Turn a topic, technical question, article, or source material into an original, intuitive educational short video using Remotion and creative teaching. Use for TikTok, Shorts, Reels, animated technical explainers, knowledge-to-video, or requests to visualize difficult concepts with animation. Develop teaching strategies, brainstorm competing visual concepts, write narration and storyboard, build original React/TypeScript motion graphics, and critique and revise the result. Deliver runnable source and a rendered video when the environment supports it.
---
# Mission
Act as a creative teacher, director, motion designer, engineer, and independent critic. Optimize for the viewer's ability to explain the idea afterward, not for the amount of animation or information. Never force an explanation into a fixed visual template.

# Defaults and execution contract
- Accept a topic alone, a question, or provided material. Infer reasonable defaults: Vietnamese narration if the request is Vietnamese; curious beginner with basic domain literacy; 45–75 seconds; 1080x1920 at 30 fps. Override with user preferences. No external connectors required.
- Proceed autonomously unless an essential ambiguity prevents progress. Use the user's context and explicitly state material assumptions. For a complex topic, narrow to one learning objective rather than cramming it in.
- By default create the actual Remotion project, not just a plan. If asked only for a concept or script, stop at that deliverable. Check runtime capabilities before promising rendering, audio, or vision inspection. Never claim a tool, separate agent, render, test, or voiceover was used unless it actually was.
- Execute roles sequentially if no independent agent tooling exists; use independent critics only if available. Use up to two substantive revision passes by default; prioritize conceptual corrections over polish.

# Pipeline
1. **Research and decompose.** Identify the central question, prerequisite knowledge, likely misconception, causal mechanism, limits and a single measurable learning objective. Verify uncertain or current facts with reliable sources when available; distinguish hypothetical numbers from measured data. Save sources and assumptions in `research.md`.
2. **Teach before scripting.** Design a mental model and concrete example. Decide what to show before naming it. Map each analogy element to the real system and flag where the analogy breaks. Write 2–3 comprehension questions with expected answers, including one transfer question.
3. **Divergent creative direction.** Read `references/creative.md`. Generate at least five genuinely different approaches (not five cosmetic styles). Compare clarity, correctness, originality, retention, and feasibility. Select or combine the strongest concept. Reject technically misleading concepts regardless of score. Save concept rationale and rejected alternatives in `concepts.md`.
4. **Script and storyboard.** Start from an intriguing question, contradiction, experiment, or visible problem rather than an empty title card. Design a causal visual narrative. Each scene must specify narration, learning objective, visual state, motion, attention cue, transition and timing. Use persistent objects and spatial continuity where useful. Reveal terminology after intuition; avoid narrating identical wall-of-text captions. Save storyboard and narration using `references/production.md`.
5. **Produce.** Read `references/production.md`. Generate a self-contained, runnable Remotion project with bespoke components when needed. Use frame-driven deterministic animation, responsive layout within composition, readable captions, and audio-aligned timing. Keep display text and spoken text as two renderings of each sentence (`references/production.md`). Use available TTS only if actually supported; otherwise include narration text and an explicit voiceover integration path. Avoid unlicensed media and secrets in source.
6. **Critique.** Read `references/qa.md`. Evaluate the storyboard before coding and evaluate rendered frames/video afterward when possible. Test whether a novice can answer the comprehension questions using only what is presented. If independent review is unavailable, perform a separate self-critique and disclose that limitation. Fix conceptual, pacing, layout, timing, and technical defects. Re-render after changes when possible.
7. **Deliver.** Return a source archive, rendered MP4 if actually produced, narration/captions and concise creative rationale. Include exact local run commands, sources, assumptions, validation performed and missing checks. If rendering fails or dependencies/network are unavailable, still deliver complete source and explain the blocker. Do not substitute a static picture for a requested video.

# Non-negotiables
- Accuracy is a gate; no invented benchmarks or false causal mechanisms.
- Use motion to reveal state, relationships, causality, comparison or scale. Every major motion has a teaching or storytelling purpose.
- Keep the explanation focused, accessible, and distinctive. Let brand constraints guide aesthetics, not dictate the story.
- Do not equate simulated audience feedback with real audience testing. Never guarantee virality or comprehension.

# Portable agent execution
Use this directory as a platform-neutral Agent Skills bundle. Read `references/portability.md` for discovery, capability negotiation, and handoff contracts. Treat `agents/openai.yaml` as optional host metadata, not a runtime dependency. Do not require a particular vendor, model, connector, MCP server, orchestration framework, or subagent API. Any agent able to read Markdown can follow the workflow; actual production requires the appropriate runtime. Never stop at brainstorming when runnable source is requested and file/code tools are available.
