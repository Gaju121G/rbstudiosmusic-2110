import { describe, it, expect } from 'vitest';
import { waVerifyState } from './whatsapp';

describe('waVerifyState — WhatsApp verification state machine', () => {
  // @kliv-spec-derived — user intent: "verification ke liye jane do whatsapp par"
  // number save ho chuka ho to code maangna chahiye, verified ho to verified dikhana chahiye
  it('number save hai par verified nahi → code chahiye', () => {
    expect(waVerifyState({ phoneSaved: true, verified: false })).toBe('code-needed');
  });

  it('verified user → verified', () => {
    expect(waVerifyState({ phoneSaved: true, verified: true })).toBe('verified');
  });

  it('number save hi nahi hua → not-saved', () => {
    expect(waVerifyState({ phoneSaved: false, verified: false })).toBe('not-saved');
    expect(waVerifyState({})).toBe('not-saved');
  });
});
