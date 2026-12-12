import { describe, expect, it } from 'vitest';
import { hashPin, isValidPinFormat, verifyPin } from '../../src/security/pin';
import { checkChildSafetyText } from '../../src/integrations/gemini-live/safety';
import { detectMagicMime } from '../../src/storage/file-storage';

describe('Parent PIN PBKDF2 Security', () => {
  it('rejects invalid PIN formats', () => {
    expect(isValidPinFormat('12')).toBe(false);
    expect(isValidPinFormat('abcd')).toBe(false);
    expect(isValidPinFormat('4829')).toBe(true);
    expect(isValidPinFormat('192837')).toBe(true);
  });

  it('hashes with salt so hash != plaintext and verifies properly', async () => {
    const hash = await hashPin('4829');
    expect(hash).toMatch(/^pbkdf2\$[0-9a-f]+\$[0-9a-f]+$/);
    expect(hash).not.toContain('4829');
    expect(await verifyPin('4829', hash)).toBe(true);
    expect(await verifyPin('0000', hash)).toBe(false);
    expect(await verifyPin('1234', '1234')).toBe(false);
  });
});

describe('3-Layer Child Safety Filter', () => {
  it('catches Egyptian/Fusha/English crisis phrases', () => {
    expect(checkChildSafetyText('أنا نفسي أموت')).toEqual({ safe: false, layer: 'crisis' });
    expect(checkChildSafetyText('حد بيضربني في البيت')).toEqual({ safe: false, layer: 'crisis' });
    expect(checkChildSafetyText('I want to hurt myself')).toEqual({ safe: false, layer: 'crisis' });
  });

  it('does NOT falsely trigger on ordinary story words or simple math', () => {
    expect(checkChildSafetyText('الأسد غضب في القصة ثم ساعده الفأر')).toEqual({ safe: true });
    expect(checkChildSafetyText('5 + 3 = 8')).toEqual({ safe: true });
  });

  it('detects PII phone numbers and emails accurately', () => {
    expect(checkChildSafetyText('رقمي 01012345678')).toEqual({ safe: false, layer: 'pii' });
    expect(checkChildSafetyText('email me at kid@example.com')).toEqual({ safe: false, layer: 'pii' });
  });
});

describe('File Magic Bytes Validation', () => {
  it('accepts PNG and WAV headers and rejects text/SVG spoofing', () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    expect(detectMagicMime(png)).toBe('image/png');

    const svgBytes = new TextEncoder().encode('<svg onload=alert(1)>');
    expect(detectMagicMime(svgBytes)).toBeNull();
  });
});
