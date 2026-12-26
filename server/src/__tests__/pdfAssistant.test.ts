import { describe, it, expect } from 'vitest';
import { resolveOutputLanguage } from '../services/pdfAssistantService.js';

describe('pdfAssistantService resolveOutputLanguage', () => {
  it('uses toggle language when no override text is provided', () => {
    expect(resolveOutputLanguage('bn', '')).toBe('bn');
    expect(resolveOutputLanguage('en', undefined)).toBe('en');
  });

  it('overrides toggle when user explicitly asks for English', () => {
    expect(resolveOutputLanguage('bn', 'please explain in English')).toBe('en');
  });

  it('overrides toggle when user explicitly asks for Bangla or writes Banglish', () => {
    expect(resolveOutputLanguage('en', 'eta sohoj vabe bujhao')).toBe('bn');
    expect(resolveOutputLanguage('en', 'বাংলায় ব্যাখ্যা করো')).toBe('bn');
  });
});
