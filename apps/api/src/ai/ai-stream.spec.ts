import { MockAiProvider } from './ai.provider';
import { agentPrompt } from './ai-agents';

describe('Bobby AI agents + streaming (mock provider)', () => {
  it('agent prompts are mode-specific', () => {
    expect(agentPrompt('storyteller')).toContain('storytelling');
    expect(agentPrompt('reading-teacher')).toContain('reading teacher');
    expect(agentPrompt('unknown-mode')).toContain('companion');
  });

  it('mock streamChat yields the same content in chunks', async () => {
    const provider = new MockAiProvider();
    expect(provider.streamChat).toBeDefined();
    let text = '';
    for await (const chunk of provider.streamChat!([{ role: 'user', content: 'مرحبا يا بوبي' }])) {
      text += chunk;
    }
    expect(text.length).toBeGreaterThan(0);
    expect(text).toContain('بوبي');
  });
});
