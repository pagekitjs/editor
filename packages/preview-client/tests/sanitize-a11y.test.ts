// @vitest-environment jsdom

import { describe, it, expect } from 'vitest';
import { sanitizeHtml, sanitizeUrl, contrastRatio } from '../src/index';

describe('sanitizeHtml', () => {
  it('keeps allowed rich-text tags and safe links', () => {
    const input = '<p>Hello <b>world</b> <a href="https://example.com" onclick="alert(1)">link</a></p>';
    const output = sanitizeHtml(input);
    expect(output).toContain('<b>world</b>');
    expect(output).toContain('<a href="https://example.com">link</a>');
    expect(output).not.toContain('onclick');
  });

  it('strips scripts, styles, and unsafe javascript: URLs', () => {
    const input = '<script>alert(1)</script><p style="color:red">Safe</p><a href="javascript:alert(1)">Bad</a>';
    const output = sanitizeHtml(input);
    expect(output).not.toContain('<script');
    expect(output).not.toContain('alert(1)');
    expect(output).not.toContain('style=');
    expect(output).not.toContain('javascript:');
    expect(output).toContain('Safe');
  });
});

describe('sanitizeUrl', () => {
  it('allows http, https, mailto, and relative URLs', () => {
    expect(sanitizeUrl('https://example.com')).toBe('https://example.com');
    expect(sanitizeUrl('mailto:hi@example.com')).toBe('mailto:hi@example.com');
    expect(sanitizeUrl('/about')).toBe('/about');
    expect(sanitizeUrl('javascript:alert(1)')).toBeNull();
  });
});

describe('contrastRatio', () => {
  it('computes 21:1 for black on white', () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 1);
  });

  it('computes 1:1 for identical colors', () => {
    expect(contrastRatio([128, 128, 128], [128, 128, 128])).toBeCloseTo(1, 2);
  });
});
