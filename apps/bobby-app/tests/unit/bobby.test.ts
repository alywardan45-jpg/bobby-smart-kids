import { describe, expect, it } from 'vitest';
import { askBobbyLocal } from '../../src/features/bobby/local-assistant';
import { restoreBackupJson } from '../../src/storage/backup';

describe('Bobby Local Assistant', () => {
  it('evaluates basic math locally', async () => {
    const res = await askBobbyLocal('5 + 3', 'ar');
    expect(res.text).toContain('8');
  });

  it('blocks personal info sharing', async () => {
    const res = await askBobbyLocal('ما هو رقم هاتفك', 'ar');
    expect(res.text).toContain('لا نشارك معلوماتنا الشخصية');
  });

  it('greets in English when lang=en', async () => {
    const res = await askBobbyLocal('hello', 'en');
    expect(res.text).toContain('Bobby');
  });
});

describe('Backup Validation', () => {
  it('rejects malformed backup JSON', async () => {
    await expect(restoreBackupJson('{"bad":true}')).rejects.toThrow();
  });

  it('rejects unsupported future backup versions', async () => {
    const futureBackup = JSON.stringify({
      version: 99,
      exportedAt: Date.now(),
      data: { children: [] },
    });
    await expect(restoreBackupJson(futureBackup)).rejects.toThrow();
  });
});
