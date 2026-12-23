---
"@pagekitjs/editor": patch
---

Polish the editor UI and fix blocks popover positioning stability:

- Fix `BlocksPopover` positioning by normalizing anchor resolution to the closest button, snapshotting the anchor rect, dynamically choosing `left`/`right` placement, and repositioning after `nextTick()`.
- Redesign `BlocksPopover` and `BlocksList` with a split layout, collapsible category list rows, thin scrollbars, and an extendable promo showcase (`blocksPopoverPromoSlides` option, `:promo-slides` prop, and `#promo` slot) with clickable slide `onClick` support.
- Add a List / Grid view toggle with `localStorage` persistence (`pagekit:blocks-panel:view-mode`) to `BlocksPanel`.
- Refine editor typography tokens (weights, line heights, letter spacing) and increase default outline SVG icon stroke width via `--editor-ui-icon-stroke-width`.
