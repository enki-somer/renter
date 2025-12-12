'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { FullPageLoading } from '@/components/ui/UnifiedLoadingSystem';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ('admin' | 'collector' | 'owner' | 'tenant')[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/login');
        return;
      }

      // Check role-based access
      if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        // Redirect based on user role
        if (user.role === 'admin') {
          router.push('/');
        } else if (user.role === 'collector') {
          router.push('/collector');
        } else if (user.role === 'owner') {
          router.push('/owner');
        } else if (user.role === 'tenant') {
          router.push('/tenant');
        }
      }
    }
  }, [isAuthenticated, isLoading, user, router, allowedRoles]);

  if (isLoading) {
    return <FullPageLoading text="جاري التحقق من الصلاحيات..." />;
  }

  if (!isAuthenticated) {
    return <FullPageLoading text="جاري إعادة التوجيه..." />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <FullPageLoading text="جاري إعادة التوجيه..." />;
  }

  return <>{children}</>;
}

