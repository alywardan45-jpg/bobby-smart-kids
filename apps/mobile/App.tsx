import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { StatusBar } from 'expo-status-bar';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

const COLORS = {
  cream: '#FFF7ED', brand: '#FF8A00', grape: '#7C3AED', leaf: '#16A34A',
  sky: '#2563EB', berry: '#DB2777', sand: '#FFD9A0', ink: '#1F2430',
};

type Screen =
  | 'login' | 'register' | 'parent' | 'childHome' | 'stories' | 'storyReader'
  | 'books' | 'chat' | 'quizzes' | 'quizPlay' | 'games' | 'gamePlay' | 'rewards';

interface Tokens { accessToken: string; refreshToken: string; user: { id: string; email: string; displayName: string; role: string; childId: string | null } }

type ApiFn = <T = any>(path: string, opts?: { method?: string; body?: unknown; kind?: 'parent' | 'child'; isPublic?: boolean }) => Promise<T>;

// Sensitive tokens live in the OS keychain/keystore (SecureStore), never AsyncStorage.
async function loadTokens(key: string): Promise<Tokens | null> {
  const raw = await SecureStore.getItemAsync(key);
  return raw ? (JSON.parse(raw) as Tokens) : null;
}
async function saveTokens(key: string, tokens: Tokens | null) {
  if (tokens) await SecureStore.setItemAsync(key, JSON.stringify(tokens));
  else await SecureStore.deleteItemAsync(key);
}

async function registerPushTokenWithToken(tokens: Tokens): Promise<void> {
  try {
    // Installed SDK typings for PermissionResponse vary by version; read granted/status defensively.
    const perm = (await Notifications.requestPermissionsAsync()) as unknown as { granted?: boolean; status?: string };
    if (!perm.granted && perm.status !== 'granted') return;
    const projectId = (Constants.expoConfig?.extra as any)?.eas?.projectId as string | undefined;
    const tokenRes = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    if (tokenRes?.data) {
      await fetch(`${API_URL}/auth/device-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokens.accessToken}` },
        body: JSON.stringify({ token: tokenRes.data, platform: 'expo' }),
        signal: AbortSignal.timeout(10000),
      });
    }
  } catch (e) {
    // Push tokens need a dev build / EAS project; web + core learning flows work without it.
    console.warn('Push registration unavailable:', e);
  }
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('login');
  const [parentTokens, setParentTokens] = useState<Tokens | null>(null);
  const [childTokens, setChildTokens] = useState<Tokens | null>(null);
  const [child, setChild] = useState<any>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [intro, setIntro] = useState<'splash' | 'onboarding' | null>('splash');
  const [onboardStep, setOnboardStep] = useState(0);

  useEffect(() => {
    const splashTimer = setTimeout(async () => {
      const seen = await AsyncStorage.getItem('bobby-onboarding-seen');
      setIntro(seen ? null : 'onboarding');
    }, 1100);
    return () => clearTimeout(splashTimer);
  }, []);

  useEffect(() => {
    (async () => {
      const p = await loadTokens('bobby-parent-tokens');
      const c = await loadTokens('bobby-child-tokens');
      const profileRaw = await AsyncStorage.getItem('bobby-child-profile');
      if (p?.user?.role === 'PARENT') setParentTokens(p);
      else if (p) {
        await fetch(`${API_URL}/auth/logout`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: p.refreshToken }),
        }).catch(() => undefined);
        await saveTokens('bobby-parent-tokens', null);
      }
      let profile: any = null;
      try { profile = profileRaw ? JSON.parse(profileRaw) : null; } catch { profile = null; }
      if (c && profile) { setChildTokens(c); setChild(profile); }
      if (c && profile) setScreen('childHome');
      else if (p?.user?.role === 'PARENT') setScreen('parent');
    })();
  }, []);

  const refreshInFlight = useRef<Map<string, Promise<boolean>>>(new Map());
  const doRefreshRef = useRef<(kind: 'parent' | 'child') => Promise<boolean>>(async () => false);

  const doRefresh = useCallback(async (kind: 'parent' | 'child'): Promise<boolean> => {
    // One in-flight rotation PER audience (parent and child never share a flight).
    const existing = refreshInFlight.current.get(kind);
    if (existing) return existing;
    const promise = (async (): Promise<boolean> => {
      // Always read the freshest stored tokens (state closures can be stale here).
      if (kind === 'parent') setParentTokens(await loadTokens('bobby-parent-tokens'));
      else setChildTokens(await loadTokens('bobby-child-tokens'));
      const stored = await loadTokens(kind === 'child' ? 'bobby-child-tokens' : 'bobby-parent-tokens');
      if (!stored?.refreshToken) return false;
      try {
        const res = await fetch(`${API_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: stored.refreshToken }),
          signal: AbortSignal.timeout(10000),
        });
        if (!res.ok) return false;
        const tokens = (await res.json()) as Tokens;
        if (kind === 'parent') { setParentTokens(tokens); await saveTokens('bobby-parent-tokens', tokens); }
        else { setChildTokens(tokens); await saveTokens('bobby-child-tokens', tokens); }
        return true;
      } catch { return false; } finally { refreshInFlight.current.delete(kind); }
    })();
    refreshInFlight.current.set(kind, promise);
    return promise;
  }, []);

  doRefreshRef.current = doRefresh;

  const api = useCallback(async <T,>(path: string, opts: { method?: string; body?: unknown; kind?: 'parent' | 'child'; isPublic?: boolean; _retried?: boolean } = {}): Promise<T> => {
    // On retry after a refresh, re-read SecureStore so the NEW access token is used
    // (React state captured by this closure is still the pre-refresh token).
    let stored = opts.kind === 'child' ? childTokens : opts.kind === 'parent' ? parentTokens : null;
    if (opts._retried && opts.kind) {
      stored = await loadTokens(opts.kind === 'child' ? 'bobby-child-tokens' : 'bobby-parent-tokens');
    }
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (!opts.isPublic && stored?.accessToken) headers.Authorization = `Bearer ${stored.accessToken}`;
    const res = await fetch(`${API_URL}${path}`, {
      method: opts.method ?? 'GET',
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      signal: AbortSignal.timeout(15000),
    });
    if (res.status === 401 && !opts.isPublic && !opts._retried && opts.kind) {
      const refreshed = await doRefreshRef.current(opts.kind);
      if (refreshed) return api<T>(path, { ...opts, _retried: true });
    }
    if (!res.ok) {
      let msg = `Request failed (${res.status})`;
      try { const d = await res.json(); if (typeof d?.message === 'string') msg = d.message; else if (Array.isArray(d?.message)) msg = d.message.join('، '); } catch { /* ignore */ }
      throw new Error(msg);
    }
    return res.json() as Promise<T>;
  }, [parentTokens, childTokens]);

  async function logout() {
    // Revoke BOTH parent and child refresh tokens server-side (freshest copies).
    const freshParent = await loadTokens('bobby-parent-tokens').catch(() => null);
    const freshChild = await loadTokens('bobby-child-tokens').catch(() => null);
    const refreshTokens = [freshParent?.refreshToken ?? parentTokens?.refreshToken, freshChild?.refreshToken ?? childTokens?.refreshToken].filter(Boolean) as string[];
    for (const refresh of refreshTokens) {
      try {
        await fetch(`${API_URL}/auth/logout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: refresh }),
          signal: AbortSignal.timeout(5000),
        });
      } catch { /* offline logout still clears locally; server session expires/rotates out */ }
    }
    setParentTokens(null); setChildTokens(null); setChild(null);
    await saveTokens('bobby-parent-tokens', null);
    await saveTokens('bobby-child-tokens', null);
    await AsyncStorage.removeItem('bobby-child-profile');
    setScreen('login'); setError('');
  }

  const childId: string | undefined = child?.id;

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.logo}>🦉 بوبي — Bobby</Text>
        {intro === 'splash' && (
          <View style={{ alignItems: 'center', paddingVertical: 60 }}>
            <Text style={{ fontSize: 110 }}>🦉</Text>
            <Text style={styles.h1}>بوبي — أطفال أذكياء</Text>
            <Text style={styles.sub}>قصص وكتب وألعاب وأسئلة ممتعة بأمان</Text>
          </View>
        )}
        {intro === 'onboarding' && (
          <View>
            <Text style={{ fontSize: 90, textAlign: 'center' }}>{['🦉', '📖', '🛡️'][onboardStep]}</Text>
            <Text style={styles.h1}>{['أهلًا بك مع بوبي!', 'اقرأ والعب وتعلّم', 'آمن وبإشراف الأهل'][onboardStep]}</Text>
            <Text style={styles.sub}>{['بوبي البومة الحكيمة صديق طفلك في التعلم.', 'قصص وكتب وألعاب واختبارات ومحادثة ذكية.', 'الأهل يرون التقدم ويتحكمون بالوقت والمحتوى.'][onboardStep]}</Text>
            <View style={[styles.row, { justifyContent: 'center' }]}>
              {[0, 1, 2].map((i) => <View key={i} style={{ width: 12, height: 12, borderRadius: 6, marginHorizontal: 4, backgroundColor: onboardStep === i ? COLORS.brand : COLORS.sand }} />)}
            </View>
            <TouchableOpacity style={[styles.btn, styles.btnBrand]} onPress={async () => {
              if (onboardStep < 2) setOnboardStep(onboardStep + 1);
              else { await AsyncStorage.setItem('bobby-onboarding-seen', '1'); setIntro(null); }
            }}><Text style={styles.btnText}>{onboardStep < 2 ? 'التالي ➡️' : 'ابدأ الآن 🎉'}</Text></TouchableOpacity>
            <TouchableOpacity style={styles.linkBtn} onPress={async () => { await AsyncStorage.setItem('bobby-onboarding-seen', '1'); setIntro(null); }}>
              <Text style={styles.linkText}>تخطي</Text>
            </TouchableOpacity>
          </View>
        )}
        {!!error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
        {intro === null && screen === 'login' && (
          <AuthScreen
            mode="login" busy={busy}
            onSubmit={async (email, password) => {
              setBusy(true); setError('');
              try {
                const tokens = await api<Tokens>('/auth/login', { method: 'POST', body: { email, password }, isPublic: true });
                if (tokens.user.role !== 'PARENT') {
                  await fetch(`${API_URL}/auth/logout`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refreshToken: tokens.refreshToken }),
                  }).catch(() => undefined);
                  throw new Error('حساب الإدارة يستخدم بوابة الويب المخصصة للموظفين.');
                }
                setParentTokens(tokens); await saveTokens('bobby-parent-tokens', tokens);
                registerPushTokenWithToken(tokens).catch(() => undefined);
                setScreen('parent');
              } catch (e: any) { setError(e.message ?? 'Login failed'); } finally { setBusy(false); }
            }}
            onToggle={() => setScreen('register')}
          />
        )}
        {intro === null && screen === 'register' && (
          <AuthScreen
            mode="register" busy={busy}
            onSubmit={async (email, password, displayName) => {
              setBusy(true); setError('');
              try {
                const tokens = await api<Tokens>('/auth/register', { method: 'POST', body: { email, password, displayName, consentAi: true }, isPublic: true });
                if (tokens.user.role !== 'PARENT') {
                  await fetch(`${API_URL}/auth/logout`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refreshToken: tokens.refreshToken }),
                  }).catch(() => undefined);
                  throw new Error('تعذر إنشاء حساب ولي أمر.');
                }
                setParentTokens(tokens); await saveTokens('bobby-parent-tokens', tokens);
                registerPushTokenWithToken(tokens).catch(() => undefined);
                setScreen('parent');
              } catch (e: any) { setError(e.message ?? 'Registration failed'); } finally { setBusy(false); }
            }}
            onToggle={() => setScreen('login')}
          />
        )}
        {intro === null && screen === 'parent' && (
          <ParentScreen
            api={api} parentName={parentTokens?.user.displayName}
            onSelectChild={async (selected: any, tokens: Tokens) => {
              setChildTokens(tokens); setChild(selected);
              await saveTokens('bobby-child-tokens', tokens);
              await AsyncStorage.setItem('bobby-child-profile', JSON.stringify(selected));
              setScreen('childHome');
            }}
            onLogout={logout}
            setError={setError}
          />
        )}
        {intro === null && screen === 'childHome' && child && (
          <>
            <Text style={styles.h1}>أهلًا يا {child.displayName}! 👋</Text>
            <Text style={styles.sub}>⭐ مستوى {child.level ?? 1} · ✨ {child.xpPoints ?? 0} نقطة</Text>
            <Tile color={COLORS.brand} title="📖 القصص" onPress={() => setScreen('stories')} />
            <Tile color={COLORS.grape} title="📚 الكتب" onPress={() => setScreen('books')} />
            <Tile color={COLORS.berry} title="💬 تحدث مع بوبي" onPress={() => setScreen('chat')} />
            <Tile color={COLORS.leaf} title="❓ الاختبارات" onPress={() => setScreen('quizzes')} />
            <Tile color={COLORS.sky} title="🎮 الألعاب" onPress={() => setScreen('games')} />
            <Tile color={COLORS.brand} title="🏅 جوائزي" onPress={() => setScreen('rewards')} />
            <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={async () => {
              setChildTokens(null); setChild(null);
              await saveTokens('bobby-child-tokens', null);
              await AsyncStorage.removeItem('bobby-child-profile');
              setScreen('parent');
            }}><Text style={styles.btnGhostText}>🔁 تبديل الطفل</Text></TouchableOpacity>
            <TouchableOpacity style={styles.linkBtn} onPress={logout}><Text style={styles.linkText}>تسجيل الخروج</Text></TouchableOpacity>
          </>
        )}
        {intro === null && screen === 'stories' && <StoriesScreen api={api} childId={childId} onOpen={(story: any) => { setChild({ ...child, _story: story }); setScreen('storyReader'); }} onBack={() => setScreen('childHome')} />}
        {intro === null && screen === 'storyReader' && <StoryReaderScreen api={api} childId={childId} storyId={child?._story?.id} onBack={() => setScreen('stories')} setError={setError} />}
        {intro === null && screen === 'books' && <BooksScreen api={api} childId={childId} onBack={() => setScreen('childHome')} />}
        {intro === null && screen === 'chat' && <ChatScreen api={api} childId={childId} childName={child?.displayName} interests={child?.interests ?? []} onBack={() => setScreen('childHome')} onOpenStory={(story: any) => { setChild({ ...child, _story: story }); setScreen('storyReader'); }} onOpenQuiz={(quiz: any) => { setChild({ ...child, _quiz: quiz }); setScreen('quizPlay'); }} onOpenGame={(key: string) => { setChild({ ...child, _game: key }); setScreen('gamePlay'); }} onOpenBooks={() => setScreen('books')} />}
        {intro === null && screen === 'quizzes' && <QuizzesScreen api={api} childId={childId} onOpen={(quiz: any) => { setChild({ ...child, _quiz: quiz }); setScreen('quizPlay'); }} onBack={() => setScreen('childHome')} />}
        {intro === null && screen === 'quizPlay' && <QuizPlayScreen api={api} childId={childId} quizId={child?._quiz?.id} onBack={() => setScreen('quizzes')} />}
        {intro === null && screen === 'games' && <GamesScreen onOpen={(key: string) => { setChild({ ...child, _game: key }); setScreen('gamePlay'); }} onBack={() => setScreen('childHome')} />}
        {intro === null && screen === 'gamePlay' && <GamePlayScreen api={api} childId={childId} gameKey={child?._game} onBack={() => setScreen('games')} />}
        {intro === null && screen === 'rewards' && <RewardsScreen api={api} childId={childId} onBack={() => setScreen('childHome')} />}
      </ScrollView>
    </View>
  );
}

function Tile({ color, title, onPress }: { color: string; title: string; onPress: () => void }) {
  return <TouchableOpacity style={[styles.tile, { backgroundColor: color }]} onPress={onPress}><Text style={styles.tileText}>{title}</Text></TouchableOpacity>;
}

function BackBtn({ onPress, label = '⬅️ رجوع' }: { onPress: () => void; label?: string }) {
  return <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={onPress}><Text style={styles.btnGhostText}>{label}</Text></TouchableOpacity>;
}

function AuthScreen({ mode, busy, onSubmit, onToggle }: {
  mode: 'login' | 'register'; busy: boolean;
  onSubmit: (email: string, password: string, displayName?: string) => void;
  onToggle: () => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  return (
    <View>
      <Text style={styles.h1}>{mode === 'login' ? '👨‍👩‍👧 تسجيل دخول الأهل' : '📝 إنشاء حساب الأهل'}</Text>
      {mode === 'register' && <TextInput style={styles.input} placeholder="الاسم" value={name} onChangeText={setName} accessibilityLabel="الاسم" />}
      <TextInput style={styles.input} placeholder="البريد الإلكتروني" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} accessibilityLabel="البريد الإلكتروني" />
      <TextInput style={styles.input} placeholder="كلمة المرور" secureTextEntry value={password} onChangeText={setPassword} accessibilityLabel="كلمة المرور" />
      <TouchableOpacity style={[styles.btn, styles.btnBrand]} disabled={busy} onPress={() => onSubmit(email, password, name)}>
        <Text style={styles.btnText}>{busy ? 'جارٍ التحميل…' : mode === 'login' ? 'تسجيل الدخول' : 'إنشاء الحساب'}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.linkBtn} onPress={onToggle}>
        <Text style={styles.linkText}>{mode === 'login' ? 'ليس لديك حساب؟ أنشئ حسابًا' : 'لديك حساب؟ سجّل الدخول'}</Text>
      </TouchableOpacity>
      {/* Demo credentials are never shipped in the app binary; use your own parent account. */}
    </View>
  );
}

function ParentScreen({ api, parentName, onSelectChild, onLogout, setError }: { api: ApiFn; parentName?: string; onSelectChild: (c: any, t: Tokens) => void; onLogout: () => void; setError: (m: string) => void }) {
  const [children, setChildren] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('2018-05-10');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try { setChildren(await api<any[]>('/children', { kind: 'parent' })); }
    catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [api, setError]);

  useEffect(() => { load(); }, [load]);

  async function create() {
    setError('');
    try {
      await api('/children', { method: 'POST', kind: 'parent', body: { displayName: name, dateOfBirth: dob, preferredLanguage: 'ar' } });
      setName(''); load();
    } catch (e: any) { setError(e.message); }
  }

  async function select(c: any) {
    setError('');
    try {
      const tokens = await api<any>(`/children/${c.id}/select`, { method: 'POST', kind: 'parent', body: {} });
      onSelectChild({ ...c, id: tokens.child.id }, tokens);
    } catch (e: any) { setError(e.message); }
  }

  return (
    <View>
      <Text style={styles.h1}>👨‍👩‍👧 لوحة الأهل</Text>
      {!!parentName && <Text style={styles.sub}>أهلًا {parentName}</Text>}
      {loading ? <Text style={styles.sub}>جارٍ التحميل…</Text> : children.length === 0 ? <Text style={styles.sub}>أضف أول ملف طفل لتبدأ.</Text> : children.map((c: any) => (
        <View key={c.id} style={styles.card}>
          <Text style={styles.cardTitle}>{c.avatarEmoji} {c.displayName} — عمر {c.age}</Text>
          <Text>⭐ مستوى {c.level} · {c.xpPoints} نقطة</Text>
          <TouchableOpacity style={[styles.btn, styles.btnGrape]} onPress={() => select(c)}><Text style={styles.btnText}>🦉 ابدأ باسم الطفل</Text></TouchableOpacity>
        </View>
      ))}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>➕ إضافة طفل</Text>
        <TextInput style={styles.input} placeholder="اسم الطفل" value={name} onChangeText={setName} />
        <TextInput style={styles.input} placeholder="تاريخ الميلاد YYYY-MM-DD" value={dob} onChangeText={setDob} autoCapitalize="none" />
        <TouchableOpacity style={[styles.btn, styles.btnBrand]} onPress={create}><Text style={styles.btnText}>إضافة الطفل</Text></TouchableOpacity>
      </View>
      <TouchableOpacity style={styles.linkBtn} onPress={onLogout}><Text style={styles.linkText}>تسجيل الخروج</Text></TouchableOpacity>
    </View>
  );
}

function StoriesScreen({ api, childId, onOpen, onBack }: { api: ApiFn; childId?: string; onOpen: (s: any) => void; onBack: () => void }) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!childId) return;
    api<{ items: any[] }>(`/stories?childId=${childId}&limit=50`, { kind: 'child' })
      .then((d) => setItems(d.items ?? [])).catch(() => setItems([])).finally(() => setLoading(false));
  }, [api, childId]);
  return (
    <View>
      <Text style={styles.h1}>📖 القصص</Text>
      {loading ? <Text style={styles.sub}>جارٍ التحميل…</Text> : items.length === 0 ? <Text style={styles.sub}>لا قصص بعد.</Text> : items.map((s) => (
        <TouchableOpacity key={s.id} style={styles.card} onPress={() => onOpen(s)}>
          <Text style={styles.cardTitle}>{s.coverEmoji} {s.title}</Text>
          <Text>{s.description}</Text>
          <Text style={styles.note}>{s.category} · عمر {s.ageMin}–{s.ageMax} · ⏱️ {s.estimatedMinutes} دقائق</Text>
        </TouchableOpacity>
      ))}
      <BackBtn onPress={onBack} />
    </View>
  );
}

function StoryReaderScreen({ api, childId, storyId, onBack, setError }: { api: ApiFn; childId?: string; storyId?: string; onBack: () => void; setError: (m: string) => void }) {
  const [story, setStory] = useState<any>(null);
  const [part, setPart] = useState(0);
  const [saved, setSaved] = useState('');
  useEffect(() => {
    if (!storyId) return;
    api<any>(`/stories/${storyId}?childId=${childId}`, { kind: 'child' }).then(setStory).catch((e: any) => setError(e.message));
  }, [api, storyId, childId, setError]);

  if (!story) return <Text style={styles.sub}>جارٍ التحميل…</Text>;
  const parts: any[] = Array.isArray(story.content) ? story.content : [];
  const pct = parts.length ? Math.round(((part + 1) / parts.length) * 100) : 0;

  async function save(p: number) {
    try {
      await api('/reading/progress', { method: 'POST', kind: 'child', body: { childId, storyId, progressPercent: p, currentPartIndex: part } });
      setSaved(p >= 100 ? '🎉 أكملت القصة وكسبت نقاطًا!' : 'تم حفظ تقدمك ✅');
    } catch (e: any) { setError(e.message); }
  }

  return (
    <View>
      <Text style={styles.h1}>{story.coverEmoji} {story.title}</Text>
      <Text style={styles.sub}>تقدم القراءة: {pct}%</Text>
      {parts[part] && (
        <View style={[styles.card, styles.storyPart]}>
          <Text style={styles.cardTitle}>{parts[part].heading}</Text>
          <Text style={styles.bodyText}>{parts[part].text}</Text>
        </View>
      )}
      {!!saved && <Text style={styles.success}>{saved}</Text>}
      <View style={styles.row}>
        <TouchableOpacity style={[styles.btn, styles.btnGhost, styles.flex1]} disabled={part === 0} onPress={() => setPart((p) => Math.max(0, p - 1))}><Text style={styles.btnGhostText}>السابق</Text></TouchableOpacity>
        {part < parts.length - 1
          ? <TouchableOpacity style={[styles.btn, styles.btnLeaf, styles.flex1]} onPress={async () => { await save(Math.round(((part + 1) / parts.length) * 100)); setPart((p) => p + 1); }}><Text style={styles.btnText}>التالي ➡️</Text></TouchableOpacity>
          : <TouchableOpacity style={[styles.btn, styles.btnLeaf, styles.flex1]} onPress={() => save(100)}><Text style={styles.btnText}>✅ إنهاء</Text></TouchableOpacity>}
      </View>
      {part >= parts.length - 1 && !!story.moralLesson && (
        <View style={styles.card}><Text style={styles.cardTitle}>💡 العِبرة</Text><Text style={styles.bodyText}>{story.moralLesson}</Text></View>
      )}
      <BackBtn onPress={onBack} label="⬅️ كل القصص" />
    </View>
  );
}

function BooksScreen({ api, childId, onBack }: { api: ApiFn; childId?: string; onBack: () => void }) {
  const [items, setItems] = useState<any[]>([]);
  const [recs, setRecs] = useState<any[] | null>(null);
  useEffect(() => {
    if (!childId) return;
    api<{ items: any[] }>(`/books?childId=${childId}&limit=50`, { kind: 'child' }).then((d) => setItems(d.items ?? [])).catch(() => setItems([]));
  }, [api, childId]);
  return (
    <View>
      <Text style={styles.h1}>📚 الكتب</Text>
      <TouchableOpacity style={[styles.btn, styles.btnGrape]} onPress={async () => {
        try { const d = await api<any>(`/ai/recommendations?childId=${childId}&language=ar`, { kind: 'child' }); setRecs(d.suggestions ?? []); } catch { setRecs([]); }
      }}><Text style={styles.btnText}>🦉 رشّح لي كتابًا</Text></TouchableOpacity>
      {recs?.map((r) => <View key={r.id} style={styles.card}><Text style={styles.cardTitle}>📖 {r.title}</Text><Text>{r.reason}</Text></View>)}
      {items.map((b) => (
        <View key={b.id} style={styles.card}>
          <Text style={styles.cardTitle}>{b.coverEmoji} {b.title}</Text>
          <Text>{b.description}</Text>
          <Text style={styles.note}>{b.category} · عمر {b.ageMin}–{b.ageMax}</Text>
        </View>
      ))}
      <BackBtn onPress={onBack} />
    </View>
  );
}

interface AssistantActionMsg { type: string; labelAr: string; storyId?: string; bookId?: string; quizId?: string; gameKey?: string; prompt?: string }
interface ChatMsg { role: string; text: string; isMock?: boolean; actions?: AssistantActionMsg[]; suggestions?: string[]; remembered?: { likes: string[]; dislikes: string[] } }

function ChatScreen({ api, childId, childName, interests, onBack, onOpenStory, onOpenQuiz, onOpenGame, onOpenBooks }: {
  api: ApiFn; childId?: string; childName?: string; interests?: string[]; onBack: () => void;
  onOpenStory?: (s: any) => void; onOpenQuiz?: (q: any) => void; onOpenGame?: (k: string) => void; onOpenBooks?: () => void;
}) {
  const fav = interests?.[0];
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: 'bobby', text: `أهلًا يا ${childName ?? 'بطل'}! 🦉 أنا بوبي، مساعدك الذكي. قولي «احكيلي قصة» أو «العب معايا» أو «أنا زهقان» وهعملها لك!` },
  ]);
  const [input, setInput] = useState('');
  const [convId, setConvId] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [starters, setStarters] = useState<string[]>([
    fav ? `احكيلي قصة عن ${fav}` : 'احكيلي قصة عن الحيوانات',
    'علمني الرياضيات', 'العب معايا لعبة الذاكرة', 'اسألني سؤال', 'احكيلي نكتة', 'أنا زهقان',
  ]);

  // Continue the last conversation + personalized starters (Bobby remembers).
  useEffect(() => {
    if (!childId) return;
    api<any[]>(`/ai/conversations?childId=${childId}`, { kind: 'child' })
      .then((convs) => {
        const latest = Array.isArray(convs) ? convs[0] : null;
        if (latest?.messages?.length) {
          setConvId(latest.id);
          const restored: ChatMsg[] = latest.messages
            .filter((m: any) => !(m.role === 'USER' && m.content === '[message withheld for safety]'))
            .map((m: any) => ({ role: m.role === 'USER' ? 'user' : 'bobby', text: m.content, isMock: Boolean(m.isMock) }));
          if (restored.length) setMessages(restored);
        }
      }).catch(() => undefined);
    api<any>(`/ai/assistant/suggestions?childId=${childId}&language=ar`, { kind: 'child' })
      .then((s) => { if (Array.isArray(s?.suggestions) && s.suggestions.length) setStarters(s.suggestions); })
      .catch(() => undefined);
  }, [api, childId]);

  async function send(raw?: string) {
    const text = (raw ?? input).trim();
    if (!text || busy) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text }]);
    setBusy(true);
    try {
      const res = await api<any>('/ai/chat', { method: 'POST', kind: 'child', body: { childId, conversationId: convId, message: text, language: 'ar' } });
      setConvId(res.conversationId);
      setMessages((m) => [...m, {
        role: 'bobby', text: res.reply, isMock: res.isMock,
        actions: Array.isArray(res.actions) ? res.actions : undefined,
        suggestions: Array.isArray(res.suggestions) ? res.suggestions : undefined,
        remembered: res.remembered?.likes?.length || res.remembered?.dislikes?.length ? res.remembered : undefined,
      }]);
    } catch (e: any) {
      setMessages((m) => [...m, { role: 'bobby', text: 'أنا آسف، حدث خطأ. جرّب مرة أخرى بعد لحظة.' }]);
    } finally { setBusy(false); }
  }

  async function runAction(a: AssistantActionMsg) {
    try {
      if (a.type === 'OPEN_STORY' && a.storyId) {
        const story = await api<any>(`/stories/${a.storyId}?childId=${childId}`, { kind: 'child' });
        if (onOpenStory) onOpenStory(story); else void send(`احكيلي عن قصة ${a.storyId}`);
      } else if (a.type === 'OPEN_BOOK') {
        if (onOpenBooks) onOpenBooks();
      } else if (a.type === 'OPEN_QUIZ' && a.quizId) {
        const quiz = await api<any>(`/quizzes/${a.quizId}?childId=${childId}`, { kind: 'child' });
        if (onOpenQuiz) onOpenQuiz(quiz);
      } else if (a.type === 'PLAY_GAME' && a.gameKey) {
        if (onOpenGame) onOpenGame(a.gameKey);
      } else if (a.prompt) {
        void send(a.prompt);
      }
    } catch (e: any) {
      setMessages((m) => [...m, { role: 'bobby', text: 'أنا آسف، حدث خطأ. جرّب مرة أخرى بعد لحظة.' }]);
    }
  }

  return (
    <View>
      <Text style={styles.h1}>🤖 مساعد بوبي الذكي</Text>
      <Text style={styles.note}>يفهمك ويعملك الحاجة — وتذكّر: لا تشارك عنوانك أو رقم هاتفك أو اسم مدرستك أبدًا.</Text>
      {messages.map((m, i) => (
        <View key={i}>
          <View style={[styles.bubble, m.role === 'user' ? styles.bubbleUser : styles.bubbleBobby]}>
            <Text style={m.role === 'user' ? styles.bubbleUserText : undefined}>
              <Text style={{ fontWeight: 'bold' }}>{m.role === 'user' ? 'أنت: ' : 'بوبي: '}</Text>
              {m.text}
              {m.isMock ? '\n(وضع تجريبي للمطورين)' : ''}
            </Text>
          </View>
          {m.role === 'bobby' && m.remembered && (
            <Text style={styles.note}>
              💾 هفتكر ده: {[...(m.remembered.likes ?? []).map((x) => `❤️ ${x}`), ...(m.remembered.dislikes ?? []).map((x) => `🚫 ${x}`)].join(' · ')}
            </Text>
          )}
          {m.role === 'bobby' && (m.actions ?? []).map((a, ai) => (
            <TouchableOpacity key={ai} style={[styles.btn, styles.btnGrape]} disabled={busy} onPress={() => runAction(a)}>
              <Text style={styles.btnText}>{a.labelAr}</Text>
            </TouchableOpacity>
          ))}
          {m.role === 'bobby' && i === messages.length - 1 && (m.suggestions ?? []).map((s) => (
            <TouchableOpacity key={s} style={[styles.btn, styles.btnGhost]} disabled={busy} onPress={() => send(s)}>
              <Text style={styles.btnGhostText}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}
      {busy && <Text style={styles.sub}>🦉 بوبي يكتب…</Text>}
      <View style={[styles.row, { flexWrap: 'wrap' }]}>
        {starters.map((s) => (
          <TouchableOpacity key={s} style={[styles.option, { minWidth: '44%' }]} disabled={busy} onPress={() => send(s)}>
            <Text>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput style={styles.input} placeholder="قول لبوبي أي حاجة… قصة؟ لعبة؟ سؤال؟" value={input} onChangeText={setInput} onSubmitEditing={() => send()} accessibilityLabel="اكتب رسالتك لبوبي" />
      <TouchableOpacity style={[styles.btn, styles.btnGrape]} disabled={busy || !input.trim()} onPress={() => send()}><Text style={styles.btnText}>إرسال إلى بوبي 📩</Text></TouchableOpacity>
      <TouchableOpacity style={styles.btn} onPress={() => { setConvId(undefined); setMessages([{ role: 'bobby', text: 'محادثة جديدة! 🦉 قولي تحب نعمل إيه؟' }]); }}><Text style={styles.btnText}>↺ محادثة جديدة</Text></TouchableOpacity>
      <BackBtn onPress={onBack} />
    </View>
  );
}

function QuizzesScreen({ api, childId, onOpen, onBack }: { api: ApiFn; childId?: string; onOpen: (q: any) => void; onBack: () => void }) {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => {
    if (!childId) return;
    api<{ items: any[] }>(`/quizzes?childId=${childId}&limit=50`, { kind: 'child' }).then((d) => setItems(d.items ?? [])).catch(() => setItems([]));
  }, [api, childId]);
  return (
    <View>
      <Text style={styles.h1}>❓ الاختبارات</Text>
      {items.length === 0 ? <Text style={styles.sub}>لا اختبارات بعد.</Text> : items.map((quiz) => (
        <TouchableOpacity key={quiz.id} style={styles.card} onPress={() => onOpen(quiz)}>
          <Text style={styles.cardTitle}>❓ {quiz.title}</Text>
          <Text>{quiz.topic} · {quiz.questionCount} أسئلة</Text>
        </TouchableOpacity>
      ))}
      <BackBtn onPress={onBack} />
    </View>
  );
}

function QuizPlayScreen({ api, childId, quizId, onBack }: { api: ApiFn; childId?: string; quizId?: string; onBack: () => void }) {
  const [quiz, setQuiz] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [textAnswers, setTextAnswers] = useState<Record<string, string>>({});
  const [dragOrders, setDragOrders] = useState<Record<string, string[]>>({});
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!quizId) return;
    api<any>(`/quizzes/${quizId}?childId=${childId}`, { kind: 'child' }).then(setQuiz).catch((e: any) => setError(e.message));
  }, [api, quizId, childId]);
  if (!quiz) return <Text style={styles.sub}>{error || 'جارٍ التحميل…'}</Text>;
  const resultById = new Map((result?.results ?? []).map((r: any) => [r.questionId, r]));

  async function submit() {
    const complete = quiz.questions.every((q: any) =>
      q.type === 'FILL_BLANK' ? (textAnswers[q.id] ?? '').trim() !== '' :
      q.type === 'DRAG_DROP' ? (dragOrders[q.id]?.length ?? 0) >= (q.options?.length ?? 0) :
      answers[q.id] !== undefined);
    if (!complete) {
      setError('أجب عن كل الأسئلة ثم أرسل إجاباتك.');
      return;
    }
    setError('');
    try {
      const res = await api<any>(`/quizzes/${quizId}/submit`, {
        method: 'POST', kind: 'child',
        body: {
          childId,
          answers: quiz.questions.map((q: any) => q.type === 'FILL_BLANK'
            ? { questionId: q.id, selectedText: textAnswers[q.id] }
            : q.type === 'DRAG_DROP'
              ? { questionId: q.id, selectedText: JSON.stringify(dragOrders[q.id] ?? []) }
              : { questionId: q.id, selectedIndex: answers[q.id] }),
          timeSeconds: 30,
        },
      });
      setResult(res);
    } catch (e: any) { setError(e.message); }
  }

  return (
    <View>
      <Text style={styles.h1}>❓ {quiz.title}</Text>
      {!!error && <Text style={styles.error}>{error}</Text>}
      {quiz.questions.map((q: any, qi: number) => {
        const r: any = resultById.get(q.id);
        return (
          <View key={q.id} style={styles.card}>
            <Text style={styles.cardTitle}>{qi + 1}. {q.text}</Text>
            {q.type === 'FILL_BLANK' ? (
              <TextInput style={styles.input} editable={!result} placeholder="اكتب إجابتك هنا…" value={textAnswers[q.id] ?? ''}
                onChangeText={(v) => setTextAnswers((a) => ({ ...a, [q.id]: v }))} />
            ) : q.type === 'DRAG_DROP' ? (
              <View>
                <Text style={styles.wordBox}>{(dragOrders[q.id] ?? []).join(' ') || 'اضغط الكلمات بالترتيب…'}</Text>
                <View style={[styles.row, { flexWrap: 'wrap', justifyContent: 'center' }]}>
                  {(q.options ?? []).map((opt: string, oi: number) => {
                    const order = dragOrders[q.id] ?? [];
                    const usedCount = order.filter((w) => w === opt).length;
                    const totalCount = (q.options ?? []).filter((w: string) => w === opt).length;
                    const dis = !!result || usedCount >= totalCount;
                    return (
                      <TouchableOpacity key={oi} disabled={dis}
                        style={[styles.option, dis && styles.locked]}
                        onPress={() => setDragOrders((d) => ({ ...d, [q.id]: [...(d[q.id] ?? []), opt] }))}>
                        <Text>{opt}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                {!result && (
                  <TouchableOpacity style={styles.linkBtn} onPress={() => setDragOrders((d) => ({ ...d, [q.id]: [] }))}>
                    <Text style={styles.linkText}>إعادة الترتيب</Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              (q.options ?? []).map((opt: string, oi: number) => (
                <TouchableOpacity key={oi} disabled={!!result}
                  style={[styles.option, answers[q.id] === oi && styles.optionSelected, r && oi === r.correctIndex && styles.optionCorrect]}
                  onPress={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}>
                  <Text>{String.fromCharCode(65 + oi)}. {opt}</Text>
                </TouchableOpacity>
              ))
            )}
            {r && (
              <Text style={{ fontWeight: 'bold', color: r.isCorrect ? COLORS.leaf : '#DC2626' }}>
                {r.isCorrect ? 'إجابة صحيحة 🎉' : 'حاول مرة أخرى 💪'}
                {r.acceptedAnswers ? `\nالإجابة الصحيحة: ${r.acceptedAnswers.join(q.type === 'FILL_BLANK' ? ' / ' : ' ')}` : ''}
                {r.explanation ? `\n${r.explanation}` : ''}
              </Text>
            )}
          </View>
        );
      })}
      {!result
        ? <TouchableOpacity style={[styles.btn, styles.btnLeaf]} onPress={submit}><Text style={styles.btnText}>إرسال الإجابات</Text></TouchableOpacity>
        : <View style={styles.card}><Text style={styles.cardTitle}>النتيجة: {result.score}% ({result.correctCount}/{result.totalCount})</Text><Text>+{result.xpEarned} نقطة ✨</Text></View>}
      <BackBtn onPress={onBack} label="⬅️ كل الاختبارات" />
    </View>
  );
}

function GamesScreen({ onOpen, onBack }: { onOpen: (k: string) => void; onBack: () => void }) {
  return (
    <View>
      <Text style={styles.h1}>🎮 الألعاب التعليمية</Text>
      <Tile color={COLORS.grape} title="🃏 لعبة الذاكرة" onPress={() => onOpen('memory-match')} />
      <Tile color={COLORS.brand} title="🔤 بنّاء الكلمات" onPress={() => onOpen('word-builder')} />
      <Tile color={COLORS.leaf} title="➗ تحدي الرياضيات" onPress={() => onOpen('math-challenge')} />
      <Tile color={COLORS.brand} title="🔤 لعبة الحروف" onPress={() => onOpen('alphabet-game')} />
      <Tile color={COLORS.sky} title="🔺 الأشكال" onPress={() => onOpen('shape-recognition')} />
      <Tile color={COLORS.grape} title="🦁 الحيوانات" onPress={() => onOpen('animal-recognition')} />
      <Tile color={COLORS.berry} title="📖 بناء المفردات" onPress={() => onOpen('vocabulary-builder')} />
      <Tile color={COLORS.leaf} title="🐢 مطابقة الكلمات" onPress={() => onOpen('word-matching')} />
      <Tile color={COLORS.brand} title="✍️ لعبة الإملاء" onPress={() => onOpen('spelling-game')} />
      <Tile color={COLORS.grape} title="🧩 لعبة الترتيب" onPress={() => onOpen('puzzle-game')} />
      <Tile color={COLORS.sky} title="📚 تحدي القراءة" onPress={() => onOpen('reading-challenge')} />
      <BackBtn onPress={onBack} />
    </View>
  );
}

function GamePlayScreen({ api, childId, gameKey, onBack }: { api: ApiFn; childId?: string; gameKey?: string; onBack: () => void }) {
  const [difficulty, setDifficulty] = useState(1);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<any>(null);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [flipsHistory, setFlipsHistory] = useState<number[]>([]);
  const [memorized, setMemorized] = useState(false);
  const [tiles, setTiles] = useState<string[]>([]);
  const [picked, setPicked] = useState<number[]>([]); // tile indexes in TAP order
  const [mathAnswers, setMathAnswers] = useState<string[]>([]);
  const [choiceAnswers, setChoiceAnswers] = useState<number[]>([]);
  const [spellingText, setSpellingText] = useState('');
  const [selectedPair, setSelectedPair] = useState<number | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<number, number>>({});
  const [puzzleOrder, setPuzzleOrder] = useState<string[]>([]);
  const startedAt = useMemo(() => Date.now(), [sessionId]);

  const labels: Record<string, string> = {
    'memory-match': '🃏 لعبة الذاكرة', 'word-builder': '🔤 بنّاء الكلمات', 'math-challenge': '➗ تحدي الرياضيات',
    'alphabet-game': '🔤 لعبة الحروف', 'shape-recognition': '🔺 الأشكال', 'animal-recognition': '🦁 الحيوانات',
    'vocabulary-builder': '📖 بناء المفردات', 'word-matching': '🐢 مطابقة الكلمات', 'spelling-game': '✍️ لعبة الإملاء',
    'puzzle-game': '🧩 لعبة الترتيب', 'reading-challenge': '📚 تحدي القراءة',
  };

  async function start() {
    setError(''); setResult(null);
    try {
      const data = await api<any>('/games/sessions', { method: 'POST', kind: 'child', body: { childId, gameKey, difficulty } });
      setSessionId(data.sessionId); setChallenge(data.challenge);
      setFlipped([]); setMatched(new Set()); setMoves(0); setFlipsHistory([]);
      if (gameKey === 'memory-match') { setMemorized(true); setTimeout(() => setMemorized(false), 4000); }
      if (gameKey === 'word-builder') { setTiles(data.challenge.letters ?? []); setPicked([]); }
      if (gameKey === 'math-challenge') setMathAnswers(new Array((data.challenge.questions ?? []).length).fill(''));
      setSpellingText(''); setMatchedPairs({}); setSelectedPair(null); setPuzzleOrder([]);
      if (['alphabet-game', 'shape-recognition', 'animal-recognition', 'vocabulary-builder', 'reading-challenge'].includes(gameKey ?? '')) {
        setChoiceAnswers(new Array((data.challenge.questions ?? []).length).fill(-1));
      }
    } catch (e: any) { setError(e.message); }
  }

  async function complete(payload: any) {
    try {
      const res = await api<any>(`/games/sessions/${sessionId}/complete`, {
        method: 'POST', kind: 'child',
        body: { childId, durationSeconds: Math.max(0, Math.round((Date.now() - startedAt) / 1000)), ...payload },
      });
      setResult(res);
    } catch (e: any) { setError(e.message); }
  }

  const deck: any[] = challenge?.deck ?? [];
  const pairs: number = challenge?.pairs ?? 0;
  function flip(idx: number) {
    if (memorized || result || flipped.length >= 2 || flipped.includes(idx) || matched.has(deck[idx].emoji)) return;
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      const nextFlips = [...flipsHistory, next[0], next[1]];
      setFlipsHistory(nextFlips);
      setMoves((m) => m + 1);
      const [a, b] = next;
      if (deck[a].emoji === deck[b].emoji) {
        const s = new Set(matched); s.add(deck[a].emoji); setMatched(s); setFlipped([]);
        if (s.size === pairs) complete({ moves: moves + 1, pairsFound: pairs, flips: nextFlips });
      } else { setTimeout(() => setFlipped([]), 800); }
    }
  }
  const formedWord = picked.map((idx) => tiles[idx]).join('');

  return (
    <View>
      <Text style={styles.h1}>{labels[gameKey ?? ''] ?? '🎮 لعبة'}</Text>
      {!!error && <Text style={styles.error}>{error}</Text>}
      <View style={styles.card}>
        <Text style={{ fontWeight: 'bold' }}>مستوى الصعوبة</Text>
        <View style={styles.row}>
          {[1, 2, 3].map((d) => (
            <TouchableOpacity key={d} style={[styles.diffBtn, difficulty === d && styles.diffBtnActive]} onPress={() => { setDifficulty(d); setSessionId(null); setChallenge(null); setResult(null); }}>
              <Text style={{ fontWeight: 'bold' }}>{d}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={[styles.btn, styles.btnGrape]} onPress={start}><Text style={styles.btnText}>▶️ ابدأ</Text></TouchableOpacity>
        {gameKey === 'memory-match' && sessionId && !result && (
          <Text style={styles.note}>{memorized ? '👀 احفظ البطاقات…' : `حركات: ${moves} · أزواج: ${matched.size}/${pairs}`}</Text>
        )}
      </View>

      {!!sessionId && !result && gameKey === 'memory-match' && (
        <View style={styles.memoryGrid}>
          {deck.map((card: any, idx: number) => {
            const faceUp = memorized || flipped.includes(idx) || matched.has(card.emoji);
            return (
              <TouchableOpacity key={card.cardId} style={[styles.memoryCard, faceUp && styles.memoryCardUp]} onPress={() => flip(idx)} disabled={faceUp}>
                <Text style={{ fontSize: 32 }}>{faceUp ? card.emoji : '🦉'}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {!!sessionId && !result && gameKey === 'word-builder' && (
        <View style={styles.card}>
          <Text style={{ textAlign: 'center', fontWeight: 'bold' }}>رتّب الحروف لتكوّن الكلمة:</Text>
          <Text style={styles.wordBox}>{formedWord || '……'}</Text>
          <View style={[styles.row, { flexWrap: 'wrap', justifyContent: 'center' }]}>
            {tiles.map((letter, i) => (
              <TouchableOpacity key={i} disabled={picked.includes(i)} style={[styles.letterTile, picked.includes(i) && styles.letterTileUsed]}
                onPress={() => setPicked((p) => [...p, i])}>
                <Text style={styles.letterText}>{letter}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={() => setPicked([])}><Text style={styles.btnGhostText}>إعادة</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.btnLeaf]} disabled={!formedWord} onPress={() => complete({ formedWord })}><Text style={styles.btnText}>تحقق من الكلمة</Text></TouchableOpacity>
        </View>
      )}

      {!!sessionId && !result && gameKey === 'math-challenge' && (
        <View>
          {(challenge?.questions ?? []).map((q: any, i: number) => (
            <View key={q.id} style={styles.card}>
              <Text style={styles.cardTitle}>{i + 1}. {q.a} {q.op === '+' ? '+' : '−'} {q.b} = ؟</Text>
              <TextInput style={styles.input} keyboardType="numeric" placeholder="الإجابة" value={mathAnswers[i] ?? ''}
                onChangeText={(v) => setMathAnswers((a) => a.map((x, idx) => (idx === i ? v : x)))} />
            </View>
          ))}
          <TouchableOpacity style={[styles.btn, styles.btnLeaf]} disabled={mathAnswers.some((v) => v === '')}
            onPress={() => complete({ answers: mathAnswers.map((v) => Number(v)) })}><Text style={styles.btnText}>إرسال الإجابات</Text></TouchableOpacity>
        </View>
      )}

      {!!sessionId && !result && ['alphabet-game', 'shape-recognition', 'animal-recognition', 'vocabulary-builder', 'reading-challenge'].includes(gameKey ?? '') && (
        <View>
          {(challenge?.questions ?? []).map((q: any, i: number) => (
            <View key={q.id} style={styles.card}>
              {!!q.passage && <Text style={styles.bodyText}>{q.passage}</Text>}
              {!!q.promptEmoji && <Text style={{ fontSize: 52, textAlign: 'center' }}>{q.promptEmoji}</Text>}
              {!!q.promptText && <Text style={[styles.cardTitle, { textAlign: 'center' }]}>{q.promptText}</Text>}
              {(q.options ?? []).map((opt: string, oi: number) => (
                <TouchableOpacity key={oi} style={[styles.option, choiceAnswers[i] === oi && styles.optionSelected]}
                  onPress={() => setChoiceAnswers((a) => a.map((v, idx) => (idx === i ? oi : v)))}>
                  <Text>{String.fromCharCode(65 + oi)}. {opt}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
          <TouchableOpacity style={[styles.btn, styles.btnLeaf]} disabled={choiceAnswers.some((v) => v < 0)}
            onPress={() => complete({ answers: choiceAnswers })}><Text style={styles.btnText}>إرسال الإجابات</Text></TouchableOpacity>
        </View>
      )}

      {!!sessionId && !result && gameKey === 'word-matching' && (
        <View style={styles.card}>
          <Text style={{ fontWeight: 'bold', textAlign: 'center' }}>اضغط حيوانًا ثم اسمه الصحيح:</Text>
          <View style={[styles.row, { flexWrap: 'wrap', justifyContent: 'center' }]}>
            {(challenge?.pairs ?? []).map((pr: any, i: number) => (
              <TouchableOpacity key={i} disabled={matchedPairs[i] !== undefined} style={[styles.letterTile, selectedPair === i && { backgroundColor: COLORS.grape }, matchedPairs[i] !== undefined && { backgroundColor: COLORS.leaf }]}
                onPress={() => setSelectedPair(i)}>
                <Text style={{ fontSize: 28 }}>{pr.emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
            {(challenge?.names ?? []).map((nm: string, ni: number) => {
              const usedBy = Object.values(matchedPairs).includes(ni);
              return (
                <TouchableOpacity key={ni} disabled={usedBy || selectedPair === null} style={[styles.option, { minWidth: '44%' }, usedBy && styles.optionCorrect]}
                  onPress={() => { if (selectedPair !== null) { setMatchedPairs((m) => ({ ...m, [selectedPair]: ni })); setSelectedPair(null); } }}>
                  <Text style={{ fontWeight: 'bold' }}>{nm}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <TouchableOpacity style={[styles.btn, styles.btnLeaf]} disabled={(challenge?.pairs ?? []).length === 0 || Object.keys(matchedPairs).length < (challenge?.pairs ?? []).length}
            onPress={() => complete({ matchedPairs: (challenge?.pairs ?? []).map((_: any, i: number) => matchedPairs[i]) })}><Text style={styles.btnText}>تحقق من المطابقات</Text></TouchableOpacity>
        </View>
      )}

      {!!sessionId && !result && gameKey === 'spelling-game' && (
        <View style={styles.card}>
          <Text style={{ fontWeight: 'bold', textAlign: 'center' }}>اكتب الكلمة الصحيحة ({challenge?.wordLength ?? ''} أحرف):</Text>
          <TextInput style={styles.input} placeholder="✍️ …" value={spellingText} onChangeText={setSpellingText} />
          <TouchableOpacity style={[styles.btn, styles.btnLeaf]} disabled={!spellingText.trim()} onPress={() => complete({ formedWord: spellingText })}><Text style={styles.btnText}>تحقق من الكلمة</Text></TouchableOpacity>
        </View>
      )}

      {!!sessionId && !result && gameKey === 'puzzle-game' && (
        <View style={styles.card}>
          <Text style={{ fontWeight: 'bold', textAlign: 'center' }}>اضغط الصور بالترتيب الصحيح:</Text>
          <Text style={styles.wordBox}>{(challenge?.items ?? []).filter((it: any) => puzzleOrder.includes(it.id)).sort((a: any, b: any) => puzzleOrder.indexOf(a.id) - puzzleOrder.indexOf(b.id)).map((it: any) => it.emoji).join(' ') || '……'}</Text>
          <View style={[styles.row, { flexWrap: 'wrap', justifyContent: 'center' }]}>
            {(challenge?.items ?? []).map((it: any) => (
              <TouchableOpacity key={it.id} disabled={puzzleOrder.includes(it.id)} style={[styles.letterTile, puzzleOrder.includes(it.id) && styles.letterTileUsed]}
                onPress={() => setPuzzleOrder((o) => [...o, it.id])}>
                <Text style={{ fontSize: 28 }}>{it.emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={() => setPuzzleOrder([])}><Text style={styles.btnGhostText}>إعادة</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.btnLeaf]} disabled={puzzleOrder.length !== (challenge?.items ?? []).length} onPress={() => complete({ selectedOrder: puzzleOrder })}><Text style={styles.btnText}>تحقق من الترتيب</Text></TouchableOpacity>
        </View>
      )}

      {!!result && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>النتيجة: {result.score}/100</Text>
          <Text>+{result.xpEarned} نقطة ✨</Text>
          {(gameKey === 'word-builder' || gameKey === 'spelling-game') && !!result.result?.expectedWord && (
            <Text>{result.correct ? 'إجابة صحيحة 🎉' : `الكلمة الصحيحة: ${result.result.expectedWord}`}</Text>
          )}
          <TouchableOpacity style={[styles.btn, styles.btnBrand]} onPress={start}><Text style={styles.btnText}>العب مرة أخرى</Text></TouchableOpacity>
        </View>
      )}
      <BackBtn onPress={onBack} label="⬅️ كل الألعاب" />
    </View>
  );
}

function RewardsScreen({ api, childId, onBack }: { api: ApiFn; childId?: string; onBack: () => void }) {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    if (!childId) return;
    api<any>(`/rewards/${childId}`, { kind: 'child' }).then(setData).catch(() => setData(null));
  }, [api, childId]);
  if (!data) return <Text style={styles.sub}>جارٍ التحميل…</Text>;
  return (
    <View>
      <Text style={styles.h1}>🏅 جوائزي</Text>
      <View style={[styles.card, { alignItems: 'center' }]}>
        <Text style={{ fontSize: 48 }}>🦉</Text>
        <Text style={styles.cardTitle}>المستوى {data.level} · ✨ {data.xpPoints} نقطة</Text>
      </View>
      {(data.achievements ?? []).map((a: any) => (
        <View key={a.key} style={[styles.card, !a.earned && styles.locked]}>
          <Text style={styles.cardTitle}>{a.iconEmoji} {a.earned ? '✅' : '🔒'} {a.titleAr}</Text>
          <Text>{a.descriptionAr}</Text>
        </View>
      ))}
      <BackBtn onPress={onBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.cream },
  container: { padding: 16, paddingBottom: 48 },
  logo: { fontSize: 28, fontWeight: '800', color: COLORS.grape, textAlign: 'center', marginBottom: 16 },
  h1: { fontSize: 26, fontWeight: '800', color: COLORS.grape, textAlign: 'center', marginVertical: 12 },
  sub: { fontSize: 16, textAlign: 'center', marginBottom: 12 },
  note: { fontSize: 13, color: '#6B7280', textAlign: 'center', marginVertical: 8 },
  error: { backgroundColor: '#FEF2F2', borderColor: '#FECACA', borderWidth: 1, color: '#B91C1C', padding: 12, borderRadius: 12, textAlign: 'center', fontWeight: 'bold', marginBottom: 12 },
  success: { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0', borderWidth: 1, color: '#15803D', padding: 12, borderRadius: 12, textAlign: 'center', fontWeight: 'bold', marginBottom: 12 },
  input: { backgroundColor: '#fff', borderColor: COLORS.sand, borderWidth: 2, borderRadius: 14, padding: 14, fontSize: 17, marginBottom: 12 },
  btn: { borderRadius: 16, paddingVertical: 15, paddingHorizontal: 18, alignItems: 'center', marginVertical: 6 },
  btnBrand: { backgroundColor: COLORS.brand },
  btnGrape: { backgroundColor: COLORS.grape },
  btnLeaf: { backgroundColor: COLORS.leaf },
  btnGhost: { backgroundColor: '#fff', borderColor: COLORS.sand, borderWidth: 2 },
  btnText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  btnGhostText: { color: COLORS.ink, fontSize: 17, fontWeight: '800' },
  flex1: { flex: 1 },
  linkBtn: { padding: 12, alignItems: 'center' },
  linkText: { color: COLORS.brand, fontWeight: '800', fontSize: 16 },
  tile: { borderRadius: 24, padding: 22, marginVertical: 6 },
  tileText: { color: '#fff', fontSize: 24, fontWeight: '800' },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 18, marginVertical: 8, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, elevation: 3 },
  cardTitle: { fontSize: 19, fontWeight: '800', marginBottom: 6 },
  bodyText: { fontSize: 18, lineHeight: 30 },
  storyPart: { backgroundColor: COLORS.cream, borderColor: COLORS.sand, borderWidth: 2 },
  row: { flexDirection: 'row', gap: 10, marginVertical: 6 },
  bubble: { borderRadius: 18, padding: 14, marginVertical: 5, maxWidth: '92%' },
  bubbleUser: { backgroundColor: COLORS.brand, alignSelf: 'flex-start' },
  bubbleBobby: { backgroundColor: '#fff', alignSelf: 'flex-end', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  bubbleUserText: { color: '#fff' },
  option: { borderColor: COLORS.sand, borderWidth: 2, borderRadius: 16, padding: 14, marginVertical: 4, backgroundColor: '#fff' },
  optionSelected: { borderColor: COLORS.brand, backgroundColor: COLORS.cream, fontWeight: '800' },
  optionCorrect: { borderColor: COLORS.leaf, backgroundColor: '#F0FDF4' },
  memoryGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  memoryCard: { width: '23%', aspectRatio: 1, backgroundColor: COLORS.grape, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginVertical: 6 },
  memoryCardUp: { backgroundColor: '#fff' },
  letterTile: { backgroundColor: COLORS.brand, borderRadius: 16, width: 52, height: 56, alignItems: 'center', justifyContent: 'center', margin: 4 },
  letterTileUsed: { backgroundColor: '#E5E7EB' },
  letterText: { color: '#fff', fontSize: 24, fontWeight: '800' },
  wordBox: { fontSize: 32, fontWeight: '800', textAlign: 'center', backgroundColor: COLORS.cream, borderRadius: 16, padding: 16, marginVertical: 12, letterSpacing: 4 },
  diffBtn: { borderColor: COLORS.sand, borderWidth: 2, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 20, backgroundColor: '#fff' },
  diffBtnActive: { backgroundColor: COLORS.cream, borderColor: COLORS.brand },
  locked: { opacity: 0.6 },
});
