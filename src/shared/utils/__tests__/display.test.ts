import { describe, it, expect } from 'vitest';
import { getContrastTextColor } from '../display';

describe('getContrastTextColor', () => {
  it('returns #000 for light backgrounds', () => {
    expect(getContrastTextColor('#FFFFFF')).toBe('#000'); // white
    expect(getContrastTextColor('#FFFFAA')).toBe('#000'); // light yellow
    expect(getContrastTextColor('#F0F0F0')).toBe('#000'); // light gray
  });

  it('returns #fff for dark backgrounds', () => {
    expect(getContrastTextColor('#000000')).toBe('#fff'); // black
    expect(getContrastTextColor('#222222')).toBe('#fff'); // dark gray
    expect(getContrastTextColor('#123456')).toBe('#fff'); // dark blue
  });

  it('handles colors without # prefix', () => {
    expect(getContrastTextColor('FFFFFF')).toBe('#000');
    expect(getContrastTextColor('000000')).toBe('#fff');
  });

  it('handles invalid color strings gracefully', () => {
    // Should not throw, but may return #fff or #000 depending on parse result
    expect(() => getContrastTextColor('')).not.toThrow();
    expect(() => getContrastTextColor('ZZZZZZ')).not.toThrow();
  });
}); 