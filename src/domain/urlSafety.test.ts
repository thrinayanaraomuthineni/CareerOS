import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizeSafeHttpUrl } from './urlSafety.ts';

test('sanitizeSafeHttpUrl accepts valid HTTPS and HTTP URLs', () => {
  assert.equal(
    sanitizeSafeHttpUrl('https://github.com/student'),
    'https://github.com/student'
  );
  assert.equal(
    sanitizeSafeHttpUrl('http://example.com'),
    'http://example.com'
  );
  assert.equal(
    sanitizeSafeHttpUrl('HTTPS://Example.COM/Portfolio/'),
    'https://example.com/Portfolio/'
  );
});

test('sanitizeSafeHttpUrl normalizes legitimate bare hostnames to HTTPS', () => {
  assert.equal(
    sanitizeSafeHttpUrl('github.com/student'),
    'https://github.com/student'
  );
  assert.equal(
    sanitizeSafeHttpUrl('linkedin.com/in/student'),
    'https://linkedin.com/in/student'
  );
  assert.equal(
    sanitizeSafeHttpUrl('www.internshala.com/internships'),
    'https://www.internshala.com/internships'
  );
  assert.equal(
    sanitizeSafeHttpUrl('example.co.in:8080/portal'),
    'https://example.co.in:8080/portal'
  );
});

test('sanitizeSafeHttpUrl preserves paths, query parameters, and hash fragments', () => {
  assert.equal(
    sanitizeSafeHttpUrl('https://jobs.example.org/search?role=intern&track=ai#top'),
    'https://jobs.example.org/search?role=intern&track=ai#top'
  );
  assert.equal(
    sanitizeSafeHttpUrl('scholarships.gov.in/apply?year=2026&stage=ug'),
    'https://scholarships.gov.in/apply?year=2026&stage=ug'
  );
});

test('sanitizeSafeHttpUrl trims leading and trailing whitespace', () => {
  assert.equal(
    sanitizeSafeHttpUrl('   https://github.com/student   '),
    'https://github.com/student'
  );
  assert.equal(
    sanitizeSafeHttpUrl('\n\t linkedin.com/in/student \r\n'),
    'https://linkedin.com/in/student'
  );
});

test('sanitizeSafeHttpUrl rejects javascript: and case/obfuscation variations', () => {
  assert.equal(sanitizeSafeHttpUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeSafeHttpUrl('JAVASCRIPT:alert(1)'), undefined);
  assert.equal(sanitizeSafeHttpUrl('JaVaScRiPt:void(0)'), undefined);
  assert.equal(sanitizeSafeHttpUrl('  javascript:alert(document.cookie)  '), undefined);
  assert.equal(sanitizeSafeHttpUrl('java\tscript:alert(1)'), undefined);
  assert.equal(sanitizeSafeHttpUrl('java\nscript:alert(1)'), undefined);
});

test('sanitizeSafeHttpUrl rejects data:, vbscript:, file:, and other unsupported schemes', () => {
  assert.equal(
    sanitizeSafeHttpUrl('data:text/html,<script>alert(1)</script>'),
    undefined
  );
  assert.equal(sanitizeSafeHttpUrl('DATA:text/plain;base64,SGVsbG8='), undefined);
  assert.equal(sanitizeSafeHttpUrl('vbscript:msgbox(1)'), undefined);
  assert.equal(sanitizeSafeHttpUrl('VBSCRIPT:Run()'), undefined);
  assert.equal(sanitizeSafeHttpUrl('file:///etc/passwd'), undefined);
  assert.equal(sanitizeSafeHttpUrl('ftp://files.example.com/resume.pdf'), undefined);
  assert.equal(sanitizeSafeHttpUrl('mailto:student@example.com'), undefined);
  assert.equal(sanitizeSafeHttpUrl('tel:+15551234567'), undefined);
  assert.equal(
    sanitizeSafeHttpUrl('blob:https://example.com/550e8400-e29b-41d4-a716-446655440000'),
    undefined
  );
  assert.equal(sanitizeSafeHttpUrl('evil.scheme:payload'), undefined);
});

test('sanitizeSafeHttpUrl rejects protocol-relative, relative, and malformed URLs', () => {
  assert.equal(sanitizeSafeHttpUrl('//example.com'), undefined);
  assert.equal(sanitizeSafeHttpUrl('//github.com/student'), undefined);
  assert.equal(sanitizeSafeHttpUrl('/relative/path'), undefined);
  assert.equal(sanitizeSafeHttpUrl('https://'), undefined);
  assert.equal(sanitizeSafeHttpUrl('http://'), undefined);
  assert.equal(sanitizeSafeHttpUrl('https://not-a-domain'), undefined);
  assert.equal(sanitizeSafeHttpUrl('not a url at all'), undefined);
  assert.equal(sanitizeSafeHttpUrl('https://example.com/has space'), undefined);
  assert.equal(sanitizeSafeHttpUrl('https://user:pass@example.com'), undefined);
  assert.equal(sanitizeSafeHttpUrl('https://example.com\\evil'), undefined);
  assert.equal(sanitizeSafeHttpUrl('justword'), undefined);
  assert.equal(sanitizeSafeHttpUrl('123.456'), undefined);
});

test('sanitizeSafeHttpUrl rejects empty and non-string inputs', () => {
  assert.equal(sanitizeSafeHttpUrl(''), undefined);
  assert.equal(sanitizeSafeHttpUrl('   '), undefined);
  assert.equal(sanitizeSafeHttpUrl(null), undefined);
  assert.equal(sanitizeSafeHttpUrl(undefined), undefined);
  assert.equal(sanitizeSafeHttpUrl(42), undefined);
  assert.equal(sanitizeSafeHttpUrl({ href: 'https://example.com' }), undefined);
  assert.equal(sanitizeSafeHttpUrl(['https://example.com']), undefined);
  assert.equal(sanitizeSafeHttpUrl(true), undefined);
});

test('sanitizeSafeHttpUrl enforces maximum length on normalized URLs', () => {
  const exactUrl = 'https://example.com/abc';
  assert.equal(sanitizeSafeHttpUrl(exactUrl, exactUrl.length), exactUrl);
  assert.equal(sanitizeSafeHttpUrl(exactUrl, exactUrl.length - 1), undefined);

  // Bare hostname expands with "https://" prefix; maxLen applies to normalized length
  assert.equal(sanitizeSafeHttpUrl('example.com/a', 21), 'https://example.com/a');
  assert.equal(sanitizeSafeHttpUrl('example.com/a', 20), undefined);

  const longUrl = `https://example.com/${'a'.repeat(300)}`;
  assert.equal(sanitizeSafeHttpUrl(longUrl), undefined);
  assert.equal(sanitizeSafeHttpUrl('https://example.com', 0), undefined);
});
