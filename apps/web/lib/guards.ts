'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchChildMe, fetchParentMe } from './api';

export function useChildSession() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [childProfile, setChildProfile] = useState<any>(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const profile = await fetchChildMe();
      if (cancelled) return;
      if (!profile) { router.replace('/parent'); return; }
      setChildProfile(profile);
      setReady(true);
    })();
    return () => { cancelled = true; };
  }, [router]);
  return { ready, childProfile, childId: childProfile?.id as string | undefined };
}

export function useParentSession() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [parent, setParent] = useState<any>(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const child = await fetchChildMe();
      if (cancelled) return;
      if (child) { router.replace('/child'); return; }
      const me = await fetchParentMe();
      if (cancelled) return;
      if (!me) { router.replace('/login'); return; }
      if (['ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER', 'MODERATOR'].includes(me.role)) { router.replace('/admin'); return; }
      if (me.role !== 'PARENT') { router.replace('/login'); return; }
      setParent(me);
      setReady(true);
    })();
    return () => { cancelled = true; };
  }, [router]);
  return { ready, parent };
}
