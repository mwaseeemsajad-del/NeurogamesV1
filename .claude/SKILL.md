---
name: design-system-neurofocus-trainer
description: Creates implementation-ready design-system guidance with tokens, component behavior, and accessibility standards. Use when creating or updating UI rules, component specifications, or design-system documentation.
---

<!-- TYPEUI_SH_MANAGED_START -->

# NeuroFocus Trainer

## Mission
Deliver implementation-ready design-system guidance for NeuroFocus Trainer that can be applied consistently across dashboard web app interfaces.

## Brand
- Product/brand: NeuroFocus Trainer
- URL: http://localhost:3000/
- Audience: authenticated users and operators
- Product surface: dashboard web app

## Style Foundations
- Visual style: structured, accessible, implementation-first
- Main font style: `font.family.primary=Geist`, `font.family.stack=Geist, Geist Fallback, system-ui, sans-serif`, `font.size.base=16px`, `font.weight.base=400`, `font.lineHeight.base=24px`
- Typography scale: `font.size.xs=12px`, `font.size.sm=12.48px`, `font.size.md=14.4px`, `font.size.lg=15.2px`, `font.size.xl=16px`, `font.size.2xl=37.6px`
- Color palette: `color.text.primary=#f4f2ff`, `color.text.secondary=#8b879c`, `color.border.default=#ffffff`, `color.surface.base=#000000`, `color.surface.raised=#0a0a0f`, `color.surface.strong=#08080e`
- Spacing scale: `space.1=4px`, `space.2=5.6px`, `space.3=7.2px`, `space.4=8px`, `space.5=10.4px`, `space.6=13.6px`, `space.7=15.2px`, `space.8=17.6px`
- Radius/shadow/motion tokens: `radius.xs=16px`, `radius.sm=22px`, `radius.md=999px` | `shadow.1=rgba(168, 144, 254, 0.12) 0px 0px 40px 0px`, `shadow.2=rgba(168, 144, 254, 0.18) 0px 0px 24px 0px`, `shadow.3=rgba(168, 144, 254, 0.35) 0px 8px 28px 0px` | `motion.duration.instant=200ms`

## Accessibility
- Target: WCAG 2.2 AA
- Keyboard-first interactions required.
- Focus-visible rules required.
- Contrast constraints required.

## Writing Tone
concise, confident, implementation-focused

## Rules: Do
- Use semantic tokens, not raw hex values in component guidance.
- Every component must define required states: default, hover, focus-visible, active, disabled, loading, error.
- Responsive behavior and edge-case handling should be specified for every component family.
- Accessibility acceptance criteria must be testable in implementation.

## Rules: Don't
- Do not allow low-contrast text or hidden focus indicators.
- Do not introduce one-off spacing or typography exceptions.
- Do not use ambiguous labels or non-descriptive actions.

## Guideline Authoring Workflow
1. Restate design intent in one sentence.
2. Define foundations and tokens.
3. Define component anatomy, variants, and interactions.
4. Add accessibility acceptance criteria.
5. Add anti-patterns and migration notes.
6. End with QA checklist.

## Required Output Structure
- Context and goals
- Design tokens and foundations
- Component-level rules (anatomy, variants, states, responsive behavior)
- Accessibility requirements and testable acceptance criteria
- Content and tone standards with examples
- Anti-patterns and prohibited implementations
- QA checklist

## Component Rule Expectations
- Include keyboard, pointer, and touch behavior.
- Include spacing and typography token requirements.
- Include long-content, overflow, and empty-state handling.

## Quality Gates
- Every non-negotiable rule must use "must".
- Every recommendation should use "should".
- Every accessibility rule must be testable in implementation.
- Prefer system consistency over local visual exceptions.

<!-- TYPEUI_SH_MANAGED_END -->
