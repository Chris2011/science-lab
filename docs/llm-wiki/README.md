# LLM wiki

Rules for agents that write code in Science Lab: design principles, Vue practice and the project's own conventions, tied to how this repository really works. People may read it too, but it is written to be loaded by an agent: short pages, one topic each, rules first.

Agents keep this wiki up to date with the skill [`llm-wiki`](../../.claude/skills/llm-wiki/SKILL.md). The plan and the progress live in [MASTERPLAN.md](../../MASTERPLAN.md); architecture decisions in [docs/adr/](../adr/README.md). This wiki does not repeat them.

## How to use it

1. Read only the pages the task needs (see the index).
2. A project convention beats a general rule. A rule of the wiki beats your habit.
3. If code and wiki disagree, check which is right, then fix the wrong one. Do not silently follow either.

## Index

| Page | Read it when |
| --- | --- |
| [Project conventions](project-conventions.md) | any change: where code belongs, names, texts, checks |
| [Principles](principles.md) | designing or judging a change: KISS, DRY, YAGNI, SOLID, separation of concerns |
| [Vue components](vue-components.md) | writing or changing a `.vue` file |
| [Vue reactivity](vue-reactivity.md) | state, stores, `ref`/`shallowRef`, data from outside |
| [UI and styling](ui-and-styling.md) | the `Sl*` library, theme colours, layout |
| [Accessibility](accessibility.md) | anything a person clicks, reads or hears |
| [Testing](testing.md) | unit tests, browser tests, guard tests, what must be green |
| [Log](log.md) | what changed in this wiki, and when |

## Page format

```markdown
---
title: Short name
sources: [official pages or repository files the page rests on]
updated: YYYY-MM-DD
---
```

Then the rules. Each rule says what to do and why, and names a file in this repository when one shows it. A page stays under about 100 lines; when it grows, split it and add the new page to the index.
