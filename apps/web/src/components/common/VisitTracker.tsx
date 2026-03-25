'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { trackVisit } from '../../services/admin.service';

function getViewportMode() {
  if (typeof window === 'undefined') return 'desktop';
  return window.innerWidth < 1024 ? 'mobile' : 'desktop';
}

export function VisitTracker() {
  const pathname = usePathname();
  const lastModeRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    trackVisit(pathname);

    const mode = getViewportMode();
    lastModeRef.current = mode;
    trackVisit(`${pathname}#mode:${mode}`);
  }, [pathname]);

  useEffect(() => {
    const onResize = () => {
      if (!pathname) return;
      const nextMode = getViewportMode();
      if (lastModeRef.current === nextMode) return;
      lastModeRef.current = nextMode;
      trackVisit(`${pathname}#mode:${nextMode}`);
    };

    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [pathname]);

  return null;
}
