'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/store/AuthContext';

/**
 * Dedicated logout page.
 * Navigating to /auth/logout will clear the session and redirect to home.
 */
export default function LogoutPage() {
  const { logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    logout();
    router.replace('/');
  }, [logout, router]);

  return null;
}
