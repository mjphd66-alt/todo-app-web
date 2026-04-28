'use client';

import { useAuthStore } from '@/lib/store';
import { BottomNav } from '@/components';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (!isAuthenticated && !useAuthStore.getState().isLoading) {
      router.push('/login');
    }
  }, [isAuthenticated]);

  return (
    <div className="flex-1 flex flex-col">
      {children}
    </div>
  );
}