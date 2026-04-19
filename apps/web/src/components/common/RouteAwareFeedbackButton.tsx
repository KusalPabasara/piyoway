'use client';

import { usePathname } from 'next/navigation';
import { FeedbackButton } from './FeedbackButton';

const HIDDEN_EXACT_PATHS = new Set(['/login', '/register', '/signin', '/sign-in']);

export const RouteAwareFeedbackButton = () => {
  const pathname = usePathname() || '';

  const isAdminPath = pathname === '/admin' || pathname.startsWith('/admin/');
  const isHiddenExactPath = HIDDEN_EXACT_PATHS.has(pathname);

  if (isAdminPath || isHiddenExactPath) {
    return null;
  }

  return <FeedbackButton />;
};
