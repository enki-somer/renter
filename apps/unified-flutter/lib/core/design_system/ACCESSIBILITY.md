# Accessibility (Design System)

- **Contrast**: Text meets WCAG AA (min 4.5:1 normal, 3:1 large). Semantic colors chosen for contrast on background.
- **Text scaling**: Use `MediaQuery.textScalerOf(context)` or theme text styles so system font size is respected.
- **Screen reader**: Use `Semantics(label: ...)` for buttons, inputs, and financial values. Document strategy in components.
- **Touch targets**: Minimum 44x44 logical px (`AppA11y.minTouchTarget`). Buttons and FAB use this.
- **Financial readability**: Use `AppTypography.numericDisplay` / `numericDisplayLarge` with tabular figures; ensure sufficient size and contrast for amounts.
- **Color blindness**: Do not rely on color alone for success/danger; pair with icon or text (e.g. ErrorState uses icon + message).
