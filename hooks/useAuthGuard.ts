'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';

/**
 * A client-side auth guard for the dashboard.
 * Server-side protection is provided by the API routes (checking iron-session).
 * This component provides the redirect UI experience.
 */
export function useAuthGuard() {
  const router = useRouter();
  const checkedRef = useRef(false);

  const checkAuth = useCallback(async () => {
    if (checkedRef.current) return;
    checkedRef.current = true;
    try {
      const res = await fetch('/api/auth/session');
      const data = await res.json();
      if (!data.authenticated) {
        router.replace('/login');
      }
    } catch {
      router.replace('/login');
    }
  }, [router]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);
}
