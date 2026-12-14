import { describe, it, expect } from 'vitest';
import { encodeWav } from './masterPrep';

// @kliv-spec-derived — user intent: "real song distribute hona chahiye" — Sonentra ko
// 16-bit PCM WAV master chahiye; encoder ka output asli WAV hona chahiye.
describe('encodeWav', () => {
  it('writes a valid 44-byte RIFF/WAVE header for stereo', () => {
    const left = new Float32Array([0, 0.5, -0.5, 1, -1]);
    const right = new Float32Array([0, -0.5, 0.5, -1, 1]);
    const buf = encodeWav([left, right], 44100);
    const dv = new DataView(buf);
    expect(buf.byteLength).toBe(44 + 5 * 2 * 2);
    expect(String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3))).toBe('RIFF');
    expect(String.fromCharCode(dv.getUint8(8), dv.getUint8(9), dv.getUint8(10), dv.getUint8(11))).toBe('WAVE');
    expect(dv.getUint32(24, true)).toBe(44100); // sample rate
    expect(dv.getUint16(22, true)).toBe(2); // stereo
    expect(dv.getUint16(34, true)).toBe(16); // bits per sample
  });

  it('encodes full-scale samples to int16 without clipping overflow', () => {
    const left = new Float32Array([1, -1]);
    const buf = encodeWav([left, left], 44100);
    const dv = new DataView(buf);
    // WAV interleaving is frame-major: [L0,R0,L1,R1] → offsets 44,46,48,50
    expect(dv.getInt16(44, true)).toBe(32767);  // L0 = +1.0
    expect(dv.getInt16(46, true)).toBe(32767);  // R0 = +1.0
    expect(dv.getInt16(48, true)).toBe(-32768); // L1 = -1.0
    expect(dv.getInt16(50, true)).toBe(-32768); // R1 = -1.0
  });

  it('mono input auto-duplicated to dual-mono by caller helper contract (numCh = given)', () => {
    const ch = new Float32Array([0.25]);
    const buf = encodeWav([ch, ch], 22050);
    const dv = new DataView(buf);
    expect(dv.getUint16(22, true)).toBe(2);
    expect(buf.byteLength).toBe(44 + 4);
  });
});
