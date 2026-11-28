# FinVision design tokens

The single source of theme tokens is `src/styles/tokens.css`. Components should use these variables instead of introducing one-off colors or spacing values.

## Token groups

- **Color:** page background, panels, raised panels, borders, text, muted text, accent and its readable foreground, positive, negative, and warning states.
- **Spacing:** compact, small, medium, large, and extra-large layout steps.
- **Typography:** sans-serif and monospace stacks plus small-to-large text sizes.
- **Shape and elevation:** shared corner radii and panel shadow.

## Themes

The root element uses `data-theme="dark"`, `data-theme="light"`, or `data-theme="contrast"`. The theme control cycles through all three values; token overrides are declared in the same CSS file. Use `var(--color-...)` and the spacing/type variables from CSS Modules.

## Adding a token

1. Add the variable to the base token block in `src/styles/tokens.css`.
2. Add accessible overrides for each theme in that same file.
3. Reference the variable in a component CSS Module; avoid hard-coded theme colors.
