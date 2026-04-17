# Design Philosophy — Premium Fintech Soft-Depth

## Direction
**Premium fintech soft-depth**: layered surfaces, soft shadows, clear hierarchy, numbers prominent. Enterprise-grade, trustworthy, not playful.

## Principles
- **Personality**: Professional, calm, precise. No decorative clutter.
- **Tone**: Authoritative but approachable; Arabic + English equally first-class.
- **Visual density**: Medium — enough information without crowding; generous whitespace via 8pt grid.
- **Depth strategy**: Elevation 0–5 with layered ambient + key light shadows; light from top-left; no harsh drop shadows.
- **Corner radius**: small=8, medium=12, large=16, extraLarge=24, pill=999. Buttons=medium, cards=large, modals=extraLarge, inputs=medium, chips=pill.
- **Surface layering**: background (base) → card → elevated surface → modal/sheet. Each step uses one elevation level up.

## Palette
- **Primary**: Deep slate (#1E293B light) for surfaces and text hierarchy.
- **Accent**: Indigo (#6366F1) for interactive elements, CTAs, gradients.
- **Semantic**: Success=emerald (#10B981), Warning=amber (#F59E0B), Danger=red (#EF4444).
- **Surfaces**: Light #F8FAFC bg → #FFFFFF card. Dark #0F172A bg → #1E293B card.

## Motion
- **Durations**: instant 50ms, fast 150ms, normal 250ms, slow 400ms, xSlow 600ms, pageTransition 350ms.
- **Curves**: spring (elasticOut), emphasized (easeOutCubic), decelerate.
- **Patterns**: Staggered list entrance via staggerDelay; page transitions with fade + slide.

## Platform
- iOS: HIG-compliant touch targets and patterns.
- Android: Material 3 aligned.
- Tablets / large screens: max content width + responsive breakpoints.
- RTL (Arabic) and LTR: layout flips via Directionality; no hardcoded left/right in shared components.
- Light & Dark: full semantic palettes; contrast ratios meet WCAG AA.

All tokens and components follow this philosophy.
