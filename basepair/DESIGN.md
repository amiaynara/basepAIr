# Design System Strategy: The Molecular Synthesis

## 1. Overview & Creative North Star
The Creative North Star for this system is **"The Living Laboratory."**

In high-end biotech, precision is a given, but innovation is where the soul lies. This system moves away from the rigid, "safe" corporate grids of legacy pharma and into an editorial, immersive space. We are bridging the gap between the organic complexity of genomics and the hyper-efficient logic of artificial intelligence.

We achieve this through **Intentional Asymmetry**. By breaking the expected 12-column symmetry and utilizing overlapping "glass" layers, we create a sense of discovery. Large-scale typography acts as an architectural element, while subtle, pulsing gradients represent the "living" data behind the brand.

## 2. Colors: The Helix & The Glow
The palette is rooted in the deep, sophisticated `surface` (#0f1418), providing a dark-mode-first environment that feels premium and focused.

* **Primary Identity:** Use `primary` (#b7c4ff) for core branding.
* **The "AI" Accent:** To emphasize the "AI" in **basepAIr**, utilize the `secondary` (#cdbdff) and `tertiary` (#3cd7ff) tokens. The shift from cool blue to a vibrant violet-blue creates a "cognitive" glow.
* **The "No-Line" Rule:** 1px solid borders are strictly prohibited for sectioning. Structural boundaries are defined exclusively through background shifts. For example, a `surface-container-low` section should sit directly against a `surface` background to create a "soft edge."
* **The Glass & Gradient Rule:** Floating cards or navigation bars must utilize Glassmorphism. Use `surface-container` at 70% opacity with a `20px` backdrop-blur.
* **Signature Textures:** For high-impact areas (Hero sections, CTAs), apply a linear gradient from `primary_container` (#003ec5) to `secondary_container` (#5203d5) at a 135-degree angle.

## 3. Typography: Editorial Precision
We pair the technical rigidity of **Space Grotesk** with the human-centric readability of **Manrope**.

* **The Logo (basepAIr):** Set "basep" in `headline-md` (Space Grotesk) at Medium weight. Set "AI" in `headline-md` at Bold weight, utilizing the `tertiary` (#3cd7ff) color with a subtle `4px` outer glow (using `tertiary_container`). The final "r" returns to the standard weight.
* **Display (Display-lg/md):** Use for high-impact genomic insights. The oversized scale of Space Grotesk creates an authoritative, "Scientific Journal" feel.
* **Title & Body (Title-lg, Body-lg):** Use Manrope for all functional content. It provides a necessary softness to balance the sharp display fonts.
* **Labels (Label-md/sm):** Use Inter for technical data points and micro-copy. It is optimized for high-legibility at small scales.

## 4. Elevation & Depth: Tonal Layering
Traditional drop shadows are too "web 2.0." We define hierarchy through the physical stacking of tones.

* **The Layering Principle:**
* **Base:** `surface` (#0f1418)
* **Section:** `surface-container-low` (#171c20)
* **Card/Component:** `surface-container` (#1b2024)
* **Interaction/Overlay:** `surface-bright` (#353a3e)
* **Ambient Shadows:** If an element must float (e.g., a modal), use a shadow with a `48px` blur, `0%` spread, and `8%` opacity, tinted with the `on-surface` color.
* **The Ghost Border:** For complex data tables where separation is critical, use `outline-variant` (#434653) at **15% opacity**. It should be felt, not seen.

## 5. Components: The Genomic Interface

### Buttons
* **Primary:** A "Vibrant Pill" shape. Background uses the `primary` token. No border. On hover, transition to a `secondary` gradient.
* **Tertiary (Ghost):** No background. Text uses `primary`. On hover, a `surface-container-high` background emerges with a `sm` (0.125rem) corner radius.

### Input Fields
* **Styling:** Forgo the four-sided box. Use a `surface-container-highest` background with a `2px` bottom-only border in `outline`. When focused, the bottom border glows with the `tertiary` color.

### Cards & Lists
* **Rule:** No dividers. Separate list items using the `2` spacing (0.5rem) and alternating background shifts between `surface-container-low` and `surface-container-lowest`.
* **Cards:** Use `xl` (0.75rem) roundedness. Content within cards should use intentional white space (`8` or `10` spacing) to breathe.

### High-End Detail: The "Base Pair" Loader
* Instead of a standard spinner, use two intertwined orbs (using `primary` and `tertiary`) that rotate in a DNA-helix pattern to indicate AI processing.

## 6. Do’s and Don’ts

### Do:
* **Do** use asymmetrical layouts where the left margin is wider than the right to create an editorial feel.
* **Do** use `tertiary` (#3cd7ff) sparingly as a "data-point" accent to draw the eye to AI-generated insights.
* **Do** use the `24` (6rem) spacing for major section vertical padding to maintain a "high-end" airy feel.

### Don’t:
* **Don’t** use 100% opaque borders. They clutter the technical precision of the biotech aesthetic.
* **Don’t** use pure black or pure grey. Always ensure shadows and neutrals are tinted with the deep blues of te` palette.
* **Don’t** center-align long blocks of text. Stick to sophisticated, left-aligned editorial columns.
