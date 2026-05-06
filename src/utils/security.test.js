import { describe, expect, it } from 'vitest';

import { escapeHtml, safeGithubUrl, textOrFallback } from './security.js';

describe('security utils', () => {
  it('escapa caracteres com significado em HTML', () => {
    expect(escapeHtml('<img src=x onerror="alert(1)">')).toBe(
      '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;',
    );
  });

  it('normaliza textos vazios para fallback escapado', () => {
    expect(textOrFallback('   ', '<sem valor>')).toBe('&lt;sem valor&gt;');
  });

  it('permite somente URLs HTTPS do GitHub', () => {
    expect(safeGithubUrl('https://github.com/octocat/Hello-World')).toBe(
      'https://github.com/octocat/Hello-World',
    );
    expect(safeGithubUrl('http://github.com/octocat/Hello-World')).toBe('#');
    expect(safeGithubUrl('https://github.com.evil.example/octocat')).toBe('#');
    expect(safeGithubUrl('javascript:alert(1)')).toBe('#');
  });
});
