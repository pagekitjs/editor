import type { AccessibilityIssue } from '@pagekitjs/types';

function parseRgb(color: string): [number, number, number, number] | null {
  const match = color.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (!match) {
    return null;
  }
  return [Number(match[1]), Number(match[2]), Number(match[3]), match[4] !== undefined ? Number(match[4]) : 1];
}

function channelToLinear(value: number): number {
  const normalized = value / 255;
  return normalized <= 0.03928 ? normalized / 12.92 : Math.pow((normalized + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(rgb: [number, number, number]): number {
  const r = channelToLinear(rgb[0]);
  const g = channelToLinear(rgb[1]);
  const b = channelToLinear(rgb[2]);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(fg: [number, number, number], bg: [number, number, number]): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function getEffectiveBackground(el: HTMLElement): [number, number, number] {
  let current: HTMLElement | null = el;
  while (current) {
    const bg = parseRgb(window.getComputedStyle(current).backgroundColor);
    if (bg && bg[3] > 0.1) {
      return [bg[0], bg[1], bg[2]];
    }
    current = current.parentElement;
  }
  return [255, 255, 255];
}

function getBlockId(el: Element): string | null {
  const blockEl = el.closest('[data-block]') as HTMLElement | null;
  return blockEl?.dataset.block || null;
}

export function scanAccessibility(root: ParentNode = document): AccessibilityIssue[] {
  const issues: AccessibilityIssue[] = [];
  let counter = 0;

  const nextId = (prefix: string) => `${prefix}-${++counter}`;

  // 1. Images missing alt attribute
  root.querySelectorAll('img').forEach((img) => {
    const blockId = getBlockId(img);
    if (!blockId) return;

    const hasAlt = img.hasAttribute('alt');
    const role = img.getAttribute('role');
    if (!hasAlt && role !== 'presentation' && role !== 'none') {
      issues.push({
        id: nextId('alt'),
        blockId,
        rule: 'missing-alt',
        severity: 'error',
        message: 'Image is missing an alt attribute.',
        snippet: img.getAttribute('src') || undefined,
      });
    }
  });

  // 2. Heading level skips (e.g. h1 -> h3)
  let previousLevel = 0;
  root.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((heading) => {
    const blockId = getBlockId(heading);
    if (!blockId) return;

    const level = Number(heading.tagName.slice(1));
    if (previousLevel > 0 && level > previousLevel + 1) {
      issues.push({
        id: nextId('heading'),
        blockId,
        rule: 'heading-order',
        severity: 'warning',
        message: `Heading level jumped from H${previousLevel} to H${level}.`,
        snippet: heading.textContent?.trim().slice(0, 60) || undefined,
      });
    }
    previousLevel = level;
  });

  // 3. Empty links and buttons without accessible name
  root.querySelectorAll('a, button').forEach((control) => {
    const blockId = getBlockId(control);
    if (!blockId) return;

    const text = (control.textContent || '').trim();
    const ariaLabel = (control.getAttribute('aria-label') || '').trim();
    const title = (control.getAttribute('title') || '').trim();
    const imgAlt = control.querySelector('img[alt]')?.getAttribute('alt')?.trim() || '';

    if (!text && !ariaLabel && !title && !imgAlt) {
      const label = control.tagName.toLowerCase() === 'a' ? 'Link' : 'Button';
      issues.push({
        id: nextId('control'),
        blockId,
        rule: 'empty-control',
        severity: 'error',
        message: `${label} has no accessible text or aria-label.`,
      });
    }
  });

  // 4. Low contrast text inside blocks
  const seenTextBlocks = new Set<string>();
  root
    .querySelectorAll(
      '[data-block] p, [data-block] h1, [data-block] h2, [data-block] h3, [data-block] h4, [data-block] h5, [data-block] h6, [data-block] a, [data-block] button, [data-block] span'
    )
    .forEach((node) => {
      const el = node as HTMLElement;
      const blockId = getBlockId(el);
      if (!blockId || seenTextBlocks.has(blockId)) return;

      const text = (el.textContent || '').trim();
      if (!text) return;

      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
        return;
      }

      const fg = parseRgb(style.color);
      if (!fg || fg[3] < 0.2) return;

      const bg = getEffectiveBackground(el);
      const ratio = contrastRatio([fg[0], fg[1], fg[2]], bg);
      const fontSize = parseFloat(style.fontSize) || 16;
      const isBold = parseInt(style.fontWeight, 10) >= 700;
      const isLarge = fontSize >= 24 || (fontSize >= 18.66 && isBold);
      const threshold = isLarge ? 3 : 4.5;

      if (ratio < threshold) {
        seenTextBlocks.add(blockId);
        issues.push({
          id: nextId('contrast'),
          blockId,
          rule: 'low-contrast',
          severity: 'warning',
          message: `Low text contrast (${ratio.toFixed(2)}:1, expected at least ${threshold}:1).`,
          snippet: text.slice(0, 60),
        });
      }
    });

  return issues;
}
