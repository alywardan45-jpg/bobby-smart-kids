import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import cookieParser from 'cookie-parser';
import { AppModule } from '../src/app.module';

describe('Bobby API e2e (requires DATABASE_URL + seeded DB)', () => {
  let app: INestApplication;
  const suffix = `${Date.now()}`;
  const email = `e2e-parent-${suffix}@bobby.test`;
  let parentToken = '';
  let childToken = '';
  let childId = '';
  let storyId = '';
  let quizId = '';
  let quizQuestionIds: string[] = [];
  const previousAiProvider = process.env.AI_PROVIDER;

  beforeAll(async () => {
    // E2E must be deterministic and must never send child test messages to a live provider.
    process.env.AI_PROVIDER = 'mock';
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication();
    const expressApp: any = app.getHttpAdapter().getInstance();
    if (typeof expressApp?.set === 'function') expressApp.set('trust proxy', 1);
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    if (previousAiProvider === undefined) delete process.env.AI_PROVIDER;
    else process.env.AI_PROVIDER = previousAiProvider;
  });

  it('rejects unauthenticated access', async () => {
    await request(app.getHttpServer()).get('/api/v1/stories').expect(401);
  });

  it('health is public', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    expect(res.body.status).toBe('ok');
  });

  it('registers and logs in a parent', async () => {
    const reg = await request(app.getHttpServer()).post('/api/v1/auth/register')
      .send({ email, password: 'E2ePass123!', displayName: 'E2E Parent', consentAi: true }).expect(201);
    expect(reg.body.accessToken).toBeTruthy();
    parentToken = reg.body.accessToken;
    const login = await request(app.getHttpServer()).post('/api/v1/auth/login')
      .send({ email, password: 'E2ePass123!' }).expect(201);
    parentToken = login.body.accessToken;
  });

  it('creates a child and selects a child-scoped token', async () => {
    const created = await request(app.getHttpServer()).post('/api/v1/children')
      .set('Authorization', `Bearer ${parentToken}`)
      .send({ displayName: 'E2E Kid', dateOfBirth: '2018-01-15', preferredLanguage: 'ar', interests: ['الحيوانات'] })
      .expect(201);
    childId = created.body.id;
    expect(created.body.age).toBeGreaterThanOrEqual(7);
    const selected = await request(app.getHttpServer()).post(`/api/v1/children/${childId}/select`)
      .set('Authorization', `Bearer ${parentToken}`).send({}).expect(201);
    childToken = selected.body.accessToken;
    expect(selected.body.user.role).toBe('CHILD');
  });

  it('lists seeded stories and completes reading progress', async () => {
    const list = await request(app.getHttpServer()).get('/api/v1/stories?language=ar')
      .set('Authorization', `Bearer ${childToken}`).expect(200);
    expect(list.body.total).toBeGreaterThanOrEqual(1);
    storyId = list.body.items[0].id;
    const progress = await request(app.getHttpServer()).post('/api/v1/reading/progress')
      .set('Authorization', `Bearer ${childToken}`)
      .send({ childId, storyId, progressPercent: 100, currentPartIndex: 2 }).expect(201);
    expect(progress.body.progress.completed).toBe(true);
    expect(progress.body.reward.awarded).toBe(true);
  });

  it('scores a quiz on the server', async () => {
    const list = await request(app.getHttpServer()).get('/api/v1/quizzes?language=ar')
      .set('Authorization', `Bearer ${childToken}`).expect(200);
    expect(list.body.total).toBeGreaterThanOrEqual(1);
    quizId = list.body.items[0].id;
    const playable = await request(app.getHttpServer()).get(`/api/v1/quizzes/${quizId}`)
      .set('Authorization', `Bearer ${childToken}`).expect(200);
    expect(playable.body.questions[0].correctIndex).toBeUndefined();
    quizQuestionIds = playable.body.questions.map((q: any) => q.id);
    // Fetch correct answers server-side is intentionally impossible for the client;
    // submit index 0 for all and verify the server returns a computed score shape.
    const submitted = await request(app.getHttpServer()).post(`/api/v1/quizzes/${quizId}/submit`)
      .set('Authorization', `Bearer ${childToken}`)
      .send({ childId, answers: quizQuestionIds.map((questionId) => ({ questionId, selectedIndex: 0 })), timeSeconds: 20 })
      .expect(201);
    expect(submitted.body.totalCount).toBe(quizQuestionIds.length);
    expect(typeof submitted.body.score).toBe('number');
  });

  it('plays a math game session end-to-end (server-generated questions)', async () => {
    const started = await request(app.getHttpServer()).post('/api/v1/games/sessions')
      .set('Authorization', `Bearer ${childToken}`)
      .send({ childId, gameKey: 'math-challenge', difficulty: 1 }).expect(201);
    expect(started.body.challenge.questions).toHaveLength(5);
    expect(started.body.challenge.questions[0].answer).toBeUndefined();
    const completed = await request(app.getHttpServer()).post(`/api/v1/games/sessions/${started.body.sessionId}/complete`)
      .set('Authorization', `Bearer ${childToken}`)
      .send({ childId, durationSeconds: 30, answers: [0, 0, 0, 0, 0] }).expect(201);
    expect(typeof completed.body.score).toBe('number');
  });

  it('chats with Bobby and persists the child message for the next agent turn', async () => {
    const message = 'مرحبا يا بوبي، أحب قصص الحيوانات';
    const res = await request(app.getHttpServer()).post('/api/v1/ai/chat')
      .set('Authorization', `Bearer ${childToken}`)
      .send({ childId, message, language: 'ar', mode: 'companion' }).expect(201);
    expect(res.body.reply.length).toBeGreaterThan(0);
    expect(typeof res.body.isMock).toBe('boolean');

    const conversations = await request(app.getHttpServer()).get(`/api/v1/ai/conversations?childId=${childId}`)
      .set('Authorization', `Bearer ${childToken}`).expect(200);
    const conversation = conversations.body.find((item: any) => item.id === res.body.conversationId);
    expect(conversation.messages.some((item: any) => item.role === 'USER' && item.content === message)).toBe(true);
    expect(conversation.messages.some((item: any) => item.role === 'USER' && item.content === 'dto.message')).toBe(false);
  });

  it('streams child chat through the learning agent and preserves the actual prompt', async () => {
    const message = 'احك لي حكاية قصيرة عن نجمة';
    const response = await request(app.getHttpServer()).post('/api/v1/ai/chat/stream')
      .set('Authorization', `Bearer ${childToken}`)
      .send({ childId, message, language: 'ar', mode: 'storyteller' })
      .expect('Content-Type', /text\/event-stream/).expect(201);
    const events = response.text.split(/\n\n/).filter(Boolean).map((event: string) => {
      const line = event.split('\n').find((part) => part.startsWith('data:'));
      return line ? JSON.parse(line.slice(5).trim()) : {};
    });
    const done = events.find((event: any) => event.done);
    expect(done?.isMock).toBe(true);
    expect(events.some((event: any) => typeof event.delta === 'string' && event.delta.length > 0)).toBe(true);

    const conversations = await request(app.getHttpServer()).get(`/api/v1/ai/conversations?childId=${childId}`)
      .set('Authorization', `Bearer ${childToken}`).expect(200);
    const conversation = conversations.body.find((item: any) => item.id === done.conversationId);
    expect(conversation.messages.some((item: any) => item.role === 'USER' && item.content === message)).toBe(true);
  });

  it('streams PII safely and stores the withheld marker', async () => {
    const message = 'ايميلي هو stream@example.com ورقم الموبايل 01099998888';
    const response = await request(app.getHttpServer()).post('/api/v1/ai/chat/stream')
      .set('Authorization', `Bearer ${childToken}`)
      .send({ childId, message, language: 'ar' })
      .expect('Content-Type', /text\/event-stream/).expect(201);
    const events = response.text.split(/\n\n/).filter(Boolean).map((event: string) => {
      const line = event.split('\n').find((part) => part.startsWith('data:'));
      return line ? JSON.parse(line.slice(5).trim()) : {};
    });
    const streamedText = events.map((event: any) => event.delta ?? '').join('');
    expect(streamedText).not.toContain('stream@example.com');
    expect(streamedText).not.toContain('01099998888');
    const done = events.find((event: any) => event.done);
    expect(done?.moderated).toBe(true);

    const conversations = await request(app.getHttpServer()).get(`/api/v1/ai/conversations?childId=${childId}`)
      .set('Authorization', `Bearer ${childToken}`).expect(200);
    const conversation = conversations.body.find((item: any) => item.id === done.conversationId);
    const stored = JSON.stringify(conversation.messages);
    expect(stored).toContain('[message withheld for safety]');
    expect(stored).not.toContain('stream@example.com');
    expect(stored).not.toContain('01099998888');
  });

  it('scopes assistant context/suggestions to the owning family', async () => {
    const mine = await request(app.getHttpServer()).get(`/api/v1/ai/assistant/context?childId=${childId}&language=ar`)
      .set('Authorization', `Bearer ${parentToken}`).expect(200);
    expect(mine.body.age).toBeGreaterThan(0);
    expect(Array.isArray(mine.body.interests)).toBe(true);

    const other = await request(app.getHttpServer()).post('/api/v1/auth/register')
      .send({ email: `e2e-ai-scope-${suffix}@bobby.test`, password: 'E2ePass123!', displayName: 'Scope Parent' }).expect(201);
    await request(app.getHttpServer()).get(`/api/v1/ai/assistant/context?childId=${childId}&language=ar`)
      .set('Authorization', `Bearer ${other.body.accessToken}`).expect(404);
    await request(app.getHttpServer()).get(`/api/v1/ai/assistant/suggestions?childId=${childId}&language=ar`)
      .set('Authorization', `Bearer ${other.body.accessToken}`).expect(404);
  });

  it('keeps parent, child, and staff API scopes separate', async () => {
    await request(app.getHttpServer()).get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${parentToken}`).expect(403);
    await request(app.getHttpServer()).get('/api/v1/parent/settings')
      .set('Authorization', `Bearer ${childToken}`).expect(403);

    const admin = await request(app.getHttpServer()).post('/api/v1/auth/login')
      .set('x-forwarded-for', '198.51.100.82')
      .send({ email: 'admin@bobby.local', password: 'Admin123!' }).expect(201);
    await request(app.getHttpServer()).get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${admin.body.accessToken}`).expect(200);
    await request(app.getHttpServer()).get('/api/v1/children')
      .set('Authorization', `Bearer ${admin.body.accessToken}`).expect(403);
  });

  it('moderates personal information instead of repeating it', async () => {
    const res = await request(app.getHttpServer()).post('/api/v1/ai/chat')
      .set('Authorization', `Bearer ${childToken}`)
      .send({ childId, message: 'رقم هاتفي 01234567890', language: 'ar' }).expect(201);
    expect(res.body.reply).not.toContain('01234567890');
  });

  it('withholds raw emails/phones verbatim and never stores them', async () => {
    const message = 'ايميلي هو kid@example.com ورقم الموبايل 01098765432';
    const res = await request(app.getHttpServer()).post('/api/v1/ai/chat')
      .set('Authorization', `Bearer ${childToken}`)
      .send({ childId, message, language: 'ar' }).expect(201);
    expect(res.body.reply).not.toContain('kid@example.com');
    expect(res.body.reply).not.toContain('01098765432');
    expect(res.body.moderated).toBe(true);
    const conversations = await request(app.getHttpServer()).get(`/api/v1/ai/conversations?childId=${childId}`)
      .set('Authorization', `Bearer ${childToken}`).expect(200);
    const conversation = conversations.body.find((item: any) => item.id === res.body.conversationId);
    const stored = JSON.stringify(conversation.messages);
    expect(stored).not.toContain('kid@example.com');
    expect(stored).not.toContain('01098765432');
    expect(stored).toContain('[message withheld for safety]');
  });

  it('blocks child-to-child data access', async () => {
    const other = await request(app.getHttpServer()).post('/api/v1/auth/register')
      .send({ email: `e2e-other-${suffix}@bobby.test`, password: 'E2ePass123!', displayName: 'Other Parent' }).expect(201);
    await request(app.getHttpServer()).get(`/api/v1/dashboard/parent/${childId}`)
      .set('Authorization', `Bearer ${other.body.accessToken}`).expect(404);
  });

  it('lists device sessions for the parent', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/auth/sessions')
      .set('Authorization', `Bearer ${parentToken}`).expect(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
  });

  it('exports own family data and revokes AI consent', async () => {
    const exported = await request(app.getHttpServer()).get('/api/v1/parents/me/export')
      .set('Authorization', `Bearer ${parentToken}`).expect(200);
    expect(exported.body.user.email).toBe(email);
    expect(exported.body.children.some((c: any) => c.id === childId)).toBe(true);
    // Disable AI for the child, verify chat is blocked, then re-enable.
    await request(app.getHttpServer()).patch(`/api/v1/parent/controls/${childId}`)
      .set('Authorization', `Bearer ${parentToken}`).send({ aiChatAllowed: false }).expect(200);
    await request(app.getHttpServer()).post('/api/v1/ai/chat')
      .set('Authorization', `Bearer ${childToken}`).send({ childId, message: 'مرحبا', language: 'ar' }).expect(403);
    await request(app.getHttpServer()).patch(`/api/v1/parent/controls/${childId}`)
      .set('Authorization', `Bearer ${parentToken}`).send({ aiChatAllowed: true }).expect(200);
  });

  it('accepts feedback and shows a privacy-safe leaderboard', async () => {
    await request(app.getHttpServer()).post('/api/v1/feedback')
      .set('Authorization', `Bearer ${parentToken}`)
      .send({ category: 'BUG', message: 'e2e feedback probe', childId }).expect(201);
    await request(app.getHttpServer()).get('/api/v1/rewards/leaderboard')
      .set('Authorization', `Bearer ${parentToken}`).expect(403);
    const adminLogin = await request(app.getHttpServer()).post('/api/v1/auth/login')
      .set('x-forwarded-for', '198.51.100.81')
      .send({ email: 'admin@bobby.local', password: 'Admin123!' }).expect(201);
    const board = await request(app.getHttpServer()).get('/api/v1/rewards/leaderboard')
      .set('Authorization', `Bearer ${adminLogin.body.accessToken}`).expect(200);
    expect(Array.isArray(board.body)).toBe(true);
    if (board.body.length) {
      expect(board.body[0].name).toBeTruthy();
      expect(board.body[0].id).toBeUndefined();
      expect(board.body[0].email).toBeUndefined();
    }
  });

  it('restricts uploads presign to staff roles', async () => {
    await request(app.getHttpServer()).post('/api/v1/uploads/presign')
      .set('Authorization', `Bearer ${parentToken}`)
      .send({ fileName: 'x.png', mimeType: 'image/png', sizeBytes: 100 }).expect(403);
    await request(app.getHttpServer()).post('/api/v1/uploads/presign')
      .set('Authorization', `Bearer ${childToken}`)
      .send({ fileName: 'x.png', mimeType: 'image/png', sizeBytes: 100 }).expect(403);
  });

  it('lets a content manager create a story (staff RBAC)', async () => {
    const login = await request(app.getHttpServer()).post('/api/v1/auth/login')
      .send({ email: 'content@bobby.local', password: 'Content123!' }).expect(201);
    const created = await request(app.getHttpServer()).post('/api/v1/admin/stories')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .send({
        title: `E2E Staff Story ${suffix}`, description: 'probe', language: 'ar', ageMin: 4, ageMax: 8,
        category: 'اختبار', status: 'PUBLISHED',
        content: [{ heading: 'الجزء الأول', text: 'نص تجريبي للاختبار.' }],
      }).expect(201);
    expect(created.body.id).toBeTruthy();
    const detail = await request(app.getHttpServer()).get(`/api/v1/stories/${created.body.id}`)
      .set('Authorization', `Bearer ${parentToken}`).expect(200);
    expect(detail.body.chapters.length).toBe(1);
  });

  it('plays a choice game (alphabet) with server-held answers', async () => {
    const started = await request(app.getHttpServer()).post('/api/v1/games/sessions')
      .set('Authorization', `Bearer ${childToken}`)
      .send({ childId, gameKey: 'alphabet-game', difficulty: 1 }).expect(201);
    expect(started.body.challenge.questions).toHaveLength(5);
    expect(started.body.challenge.questions[0].correctIndex).toBeUndefined();
    const completed = await request(app.getHttpServer()).post(`/api/v1/games/sessions/${started.body.sessionId}/complete`)
      .set('Authorization', `Bearer ${childToken}`)
      .send({ childId, durationSeconds: 20, answers: [0, 0, 0, 0, 0] }).expect(201);
    expect(typeof completed.body.score).toBe('number');
  });

  it('scores true/false and fill-in-the-blank questions on the server', async () => {
    const list = await request(app.getHttpServer()).get('/api/v1/quizzes?language=ar&limit=50')
      .set('Authorization', `Bearer ${childToken}`).expect(200);
    const tf = list.body.items.find((qd: any) => qd.title.includes('صح أم خطأ'));
    expect(tf).toBeTruthy();
    const playable = await request(app.getHttpServer()).get(`/api/v1/quizzes/${tf.id}`)
      .set('Authorization', `Bearer ${childToken}`).expect(200);
    expect(playable.body.questions.some((q: any) => q.acceptedAnswers !== undefined)).toBe(false);
    const submitted = await request(app.getHttpServer()).post(`/api/v1/quizzes/${tf.id}/submit`)
      .set('Authorization', `Bearer ${childToken}`)
      .send({
        childId, timeSeconds: 15,
        answers: [
          { questionId: playable.body.questions[0].id, selectedIndex: 0 },
          { questionId: playable.body.questions[1].id, selectedText: 'الكتب' },
        ],
      }).expect(201);
    expect(submitted.body.score).toBe(100);
  });

  it('rate-limits repeated failed logins (429 after threshold)', async () => {
    // Login bucket: 10/min per IP. Use a dedicated forwarded IP so this test
    // does not consume the bucket shared with the cookie-CSRF login below.
    let saw429 = false;
    for (let i = 0; i < 12; i++) {
      const res = await request(app.getHttpServer()).post('/api/v1/auth/login')
        .set('x-forwarded-for', '198.51.100.77')
        .send({ email: 'nobody-bobby-test@example.com', password: 'wrong-pass-123' });
      if (res.status === 429) { saw429 = true; break; }
      expect([400, 401]).toContain(res.status);
    }
    expect(saw429).toBe(true);
  });

  it('rejects cookie-authenticated mutations without the CSRF header', async () => {
    // Simulate a browser cookie session: login sets cookies; POST without x-bobby-client must 403.
    const agent = request.agent(app.getHttpServer());
    const login = await agent.post('/api/v1/auth/login')
      .set('x-forwarded-for', '198.51.100.82')
      .send({ email, password: 'E2ePass123!' }).expect(201);
    const cookies = String(login.headers['set-cookie'] ?? '');
    expect(cookies).toContain('bobby_access');
    expect(cookies).toContain('HttpOnly');
    // supertest agents drop Secure cookies over plain HTTP in some environments,
    // so replay the cookie explicitly to exercise the guard deterministically.
    const setCookies: string[] = (login.headers['set-cookie'] as unknown as string[]) ?? [];
    const cookieHeader = setCookies
      .map((part) => part.split(';')[0])
      .filter(Boolean)
      .join('; ');
    await agent.post('/api/v1/auth/logout').set('Cookie', cookieHeader).send({}).expect(403);
    await agent.post('/api/v1/auth/logout')
      .set('Cookie', cookieHeader)
      .set('x-bobby-client', 'web').send({}).expect(201);
  });

  it('deletion frees the email immediately and kills the session', async () => {
    const delEmail = `to-delete-${suffix}@bobby.test`;
    const reg = await request(app.getHttpServer()).post('/api/v1/auth/register')
      .send({ email: delEmail, password: 'DeleteMe123!', displayName: 'Delete Me' }).expect(201);
    const token = reg.body.accessToken;
    await request(app.getHttpServer()).post('/api/v1/parents/me/request-deletion')
      .set('Authorization', `Bearer ${token}`).send({}).expect(201);
    // Old access token must be dead immediately (guard re-checks DB status).
    await request(app.getHttpServer()).get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`).expect(401);
    // Login with the deleted credentials must fail with the clear Arabic message.
    const login = await request(app.getHttpServer()).post('/api/v1/auth/login')
      .send({ email: delEmail, password: 'DeleteMe123!' }).expect(401);
    expect(String(login.body.message)).toContain('تم حذفه');
    // The same email can register again as a fresh account.
    const again = await request(app.getHttpServer()).post('/api/v1/auth/register')
      .send({ email: delEmail, password: 'DeleteMe123!', displayName: 'Delete Me' }).expect(201);
    expect(again.body.user.email).toBe(delEmail);
    expect(again.body.user.id).not.toBe(reg.body.user.id);
  });

  it('blocks child tokens from parent endpoints', async () => {
    await request(app.getHttpServer()).get('/api/v1/children')
      .set('Authorization', `Bearer ${childToken}`).expect(403);
  });

  it('separates parent and child cookies via x-bobby-audience and preserves parent refresh on switch', async () => {
    const login = await request(app.getHttpServer()).post('/api/v1/auth/login')
      .set('x-forwarded-for', '198.51.100.83')
      .set('x-bobby-client', 'web')
      .send({ email, password: 'E2ePass123!' }).expect(201);
    const parentCookies = (login.headers['set-cookie'] as unknown as string[]) ?? [];
    const parentPairs = parentCookies.map((c) => c.split(';')[0]).filter(Boolean);

    const sel = await request(app.getHttpServer()).post(`/api/v1/children/${childId}/select`)
      .set('Cookie', parentPairs.join('; '))
      .set('x-bobby-client', 'web')
      .set('x-bobby-audience', 'parent')
      .send({}).expect(201);
    const childCookies = (sel.headers['set-cookie'] as unknown as string[]) ?? [];
    const childPairs = childCookies.map((c) => c.split(';')[0]).filter(Boolean);
    // IMPORTANT: login cleared the OTHER (child) jar before setting parent cookies,
    // and select cleared the parent jar before setting child cookies. The raw
    // header replay must therefore keep ONLY the newest value per cookie name —
    // otherwise cookie-parser keeps the first (cleared/empty) duplicate.
    const byName = new Map<string, string>();
    for (const pair of [...parentPairs, ...childPairs]) {
      const [name] = pair.split('=');
      if (name) byName.set(name, pair);
    }
    const combinedCookies = [...byName.values()].join('; ');

    const meAsParent = await request(app.getHttpServer()).get('/api/v1/auth/me')
      .set('Cookie', combinedCookies)
      .set('x-bobby-audience', 'parent')
      .expect(200);
    expect(meAsParent.body.role).toBe('PARENT');

    const meAsChild = await request(app.getHttpServer()).get('/api/v1/auth/me')
      .set('Cookie', combinedCookies)
      .set('x-bobby-audience', 'child')
      .expect(200);
    expect(meAsChild.body.role).toBe('CHILD');

    await request(app.getHttpServer()).post(`/api/v1/children/${childId}/switch`)
      .set('Cookie', combinedCookies)
      .set('x-bobby-client', 'web')
      .set('x-bobby-audience', 'child')
      .send({}).expect(201);

    // Parent refresh cookie must still work after child switch
    await request(app.getHttpServer()).post('/api/v1/auth/refresh')
      .set('Cookie', parentPairs.join('; '))
      .set('x-bobby-client', 'web')
      .set('x-bobby-audience', 'parent')
      .send({}).expect(201);
  });

  it('completes memory-match with a validated flip sequence and preserves completed story status', async () => {
    const started = await request(app.getHttpServer()).post('/api/v1/games/sessions')
      .set('Authorization', `Bearer ${childToken}`)
      .send({ childId, gameKey: 'memory-match', difficulty: 1 }).expect(201);
    const deck: Array<{ cardId: number; emoji: string }> = started.body.challenge.deck;
    const byEmoji = new Map<string, number[]>();
    deck.forEach((c, idx) => {
      const list = byEmoji.get(c.emoji) ?? [];
      list.push(idx);
      byEmoji.set(c.emoji, list);
    });
    const flips: number[] = [];
    for (const pair of byEmoji.values()) flips.push(pair[0], pair[1]);
    const completed = await request(app.getHttpServer()).post(`/api/v1/games/sessions/${started.body.sessionId}/complete`)
      .set('Authorization', `Bearer ${childToken}`)
      .send({ childId, durationSeconds: 25, moves: started.body.challenge.pairs, pairsFound: started.body.challenge.pairs, flips })
      .expect(201);
    expect(completed.body.score).toBe(100);

    // Re-reading part 0 after completing storyId must keep completed=true
    const reread = await request(app.getHttpServer()).post('/api/v1/reading/progress')
      .set('Authorization', `Bearer ${childToken}`)
      .send({ childId, storyId, progressPercent: 33, currentPartIndex: 0 }).expect(201);
    expect(reread.body.progress.completed).toBe(true);
  });
});
