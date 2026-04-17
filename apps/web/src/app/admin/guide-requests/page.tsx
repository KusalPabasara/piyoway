'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminGuideRequestsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin/YourServices');
  }, [router]);

  return null;
}
