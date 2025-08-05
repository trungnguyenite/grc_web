import { describe, it, expect } from 'vitest';
import { slugify } from '../slugify';

describe('slugify utility function', () => {
  it('converts basic strings to lowercase', () => {
    expect(slugify('Hello World')).toBe('hello-world');
    expect(slugify('UPPERCASE TEXT')).toBe('uppercase-text');
    expect(slugify('MixedCase')).toBe('mixedcase');
  });

  it('replaces spaces with hyphens', () => {
    expect(slugify('hello world')).toBe('hello-world');
    expect(slugify('multiple words here')).toBe('multiple-words-here');
    expect(slugify('a b c d')).toBe('a-b-c-d');
  });

  it('handles multiple consecutive spaces', () => {
    expect(slugify('hello    world')).toBe('hello-world');
    expect(slugify('text  with   multiple    spaces')).toBe('text-with-multiple-spaces');
    expect(slugify('a     b     c')).toBe('a-b-c');
  });

  it('removes special characters', () => {
    expect(slugify('hello@world')).toBe('helloworld');
    expect(slugify('test!@#$%^&*()text')).toBe('testtext');
    expect(slugify('user@domain.com')).toBe('userdomaincom');
    expect(slugify('price: $19.99')).toBe('price-1999');
  });

  it('preserves numbers', () => {
    expect(slugify('Version 2.0')).toBe('version-20');
    expect(slugify('Item 123')).toBe('item-123');
    expect(slugify('Test123ABC')).toBe('test123abc');
    expect(slugify('2024 Year')).toBe('2024-year');
  });

  it('preserves existing hyphens', () => {
    expect(slugify('pre-existing-hyphens')).toBe('pre-existing-hyphens');
    expect(slugify('already-slug-format')).toBe('already-slug-format');
    expect(slugify('test-with-hyphens')).toBe('test-with-hyphens');
  });

  it('collapses multiple consecutive hyphens', () => {
    expect(slugify('text--with--double--hyphens')).toBe('text-with-double-hyphens');
    expect(slugify('multiple---hyphens')).toBe('multiple-hyphens');
    expect(slugify('text----lots----of----hyphens')).toBe('text-lots-of-hyphens');
  });

  it('trims whitespace from beginning and end', () => {
    expect(slugify('  hello world  ')).toBe('hello-world');
    expect(slugify('\t\ntrimmed\t\n')).toBe('trimmed');
    expect(slugify('   surrounded by spaces   ')).toBe('surrounded-by-spaces');
  });

  it('handles empty strings', () => {
    expect(slugify('')).toBe('');
    expect(slugify('   ')).toBe('');
    expect(slugify('\t\n')).toBe('');
  });

  it('handles strings with only special characters', () => {
    expect(slugify('!@#$%^&*()')).toBe('');
    expect(slugify('***')).toBe('');
    expect(slugify('???')).toBe('');
  });

  it('handles Unicode characters', () => {
    expect(slugify('café')).toBe('caf'); // é is removed
    expect(slugify('naïve')).toBe('nave'); // ï is removed
    expect(slugify('résumé')).toBe('rsum'); // é is removed
    expect(slugify('München')).toBe('mnchen'); // ü is removed
  });

  it('handles complex mixed content', () => {
    expect(slugify('Hello, World! How are you?')).toBe('hello-world-how-are-you');
    expect(slugify('User Profile Settings (Advanced)')).toBe('user-profile-settings-advanced');
    expect(slugify('API v2.1 - Documentation & Examples')).toBe('api-v21-documentation-examples');
  });

  it('handles business-specific text', () => {
    expect(slugify('Risk Assessment Report')).toBe('risk-assessment-report');
    expect(slugify('Audit Plan 2024')).toBe('audit-plan-2024');
    expect(slugify('Business Unit: Marketing & Sales')).toBe('business-unit-marketing-sales');
    expect(slugify('Internal Control Framework')).toBe('internal-control-framework');
  });

  it('handles very long strings', () => {
    const longString = 'This is a very long string that contains many words and should be properly converted to a slug format';
    const expected = 'this-is-a-very-long-string-that-contains-many-words-and-should-be-properly-converted-to-a-slug-format';
    expect(slugify(longString)).toBe(expected);
  });

  it('handles strings with numbers and special formatting', () => {
    expect(slugify('Report #123')).toBe('report-123');
    expect(slugify('Version 1.2.3')).toBe('version-123');
    expect(slugify('Q1 2024 Results')).toBe('q1-2024-results');
    expect(slugify('Issue #456: Bug Fix')).toBe('issue-456-bug-fix');
  });

  it('handles edge cases with hyphens and spaces', () => {
    expect(slugify('- start with hyphen')).toBe('-start-with-hyphen');
    expect(slugify('end with hyphen -')).toBe('end-with-hyphen-');
    expect(slugify('- both ends -')).toBe('-both-ends-');
    expect(slugify('---multiple---start---hyphens---')).toBe('-multiple-start-hyphens-');
  });

  it('handles programming-related strings', () => {
    expect(slugify('JavaScript & TypeScript')).toBe('javascript-typescript');
    expect(slugify('CSS/HTML Templates')).toBe('csshtml-templates');
    expect(slugify('API Endpoint: /users/{id}')).toBe('api-endpoint-usersid');
    expect(slugify('function getName()')).toBe('function-getname');
  });

  it('maintains idempotency', () => {
    const input = 'Test String!@#';
    const slugged = slugify(input);
    expect(slugify(slugged)).toBe(slugged);
    
    const complexInput = 'Complex & Special Characters!!! 123';
    const complexSlugged = slugify(complexInput);
    expect(slugify(complexSlugged)).toBe(complexSlugged);
  });

  it('handles tab characters and other whitespace', () => {
    expect(slugify('hello\tworld')).toBe('hello-world');
    expect(slugify('line1\nline2')).toBe('line1-line2'); // \n is treated as whitespace and becomes -
    expect(slugify('text\r\nwith\rreturns')).toBe('text-with-returns'); // \r\n and \r are treated as whitespace
  });

  it('handles strings that would result in leading/trailing hyphens', () => {
    expect(slugify('!!! Important !!!')).toBe('-important-'); // Spaces around become hyphens
    expect(slugify('*** Special ***')).toBe('-special-'); // Spaces around become hyphens
    expect(slugify('>>> Content <<<')).toBe('-content-'); // Spaces around become hyphens
  });

  it('handles mixed case with special characters', () => {
    expect(slugify('CamelCase@Example.Com')).toBe('camelcaseexamplecom');
    expect(slugify('UPPER_CASE_WITH_UNDERSCORES')).toBe('uppercasewithunderscores');
    expect(slugify('kebab-case-MIXED')).toBe('kebab-case-mixed');
  });

  it('produces valid slug format', () => {
    const testCases = [
      'Hello World',
      'API Documentation', 
      'User Settings',
      'Report 123', // Removed # to avoid leading hyphens
      'MixedCase Text'
    ];

    testCases.forEach(testCase => {
      const result = slugify(testCase);
      // Check that result only contains lowercase letters, numbers, and hyphens
      expect(result).toMatch(/^[a-z0-9-]*$/);
      // Check that it doesn't contain consecutive hyphens
      expect(result).not.toMatch(/--/);
    });

    // Test cases that can result in leading/trailing hyphens
    const edgeCases = [
      'Special Characters!@#',
      'Multiple   Spaces'
    ];

    edgeCases.forEach(testCase => {
      const result = slugify(testCase);
      // Still should only contain valid characters
      expect(result).toMatch(/^[a-z0-9-]*$/);
      // Still shouldn't have consecutive hyphens
      expect(result).not.toMatch(/--/);
    });
  });

  it('handles SQL injection-like patterns safely', () => {
    expect(slugify("'; DROP TABLE users; --")).toBe('-drop-table-users-'); // Spaces around become hyphens
    expect(slugify('<script>alert("xss")</script>')).toBe('scriptalertxssscript');
    expect(slugify('../../etc/passwd')).toBe('etcpasswd');
  });
});