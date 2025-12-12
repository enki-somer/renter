import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../lib/api';
import { User } from '../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export const useAuth = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Fetch current user on mount
  const { data: currentUser, isLoading: isLoadingUser, error: userError } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: authApi.getMe,
    retry: false,
    refetchOnWindowFocus: false,
  });

  // Update auth state when user is fetched
  useEffect(() => {
    if (!isLoadingUser) {
      if (currentUser && !userError) {
        setAuthState({
          user: currentUser,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        setAuthState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    }
  }, [currentUser, isLoadingUser, userError]);

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: ({ emailOrPhone, password }: { emailOrPhone: string; password: string }) =>
      authApi.login(emailOrPhone, password),
    onSuccess: (data) => {
      // Invalidate and refetch user
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      
      // Redirect based on role
      const user = data?.user;
      if (user.role === 'admin') {
        router.push('/');
      } else if (user.role === 'collector') {
        router.push('/collector');
      } else if (user.role === 'owner') {
        router.push('/owner');
      } else if (user.role === 'tenant') {
        router.push('/tenant');
      }
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      queryClient.clear();
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
      router.push('/login');
    },
  });

  const login = useCallback(
    (emailOrPhone: string, password: string) => {
      return loginMutation.mutateAsync({ emailOrPhone, password });
    },
    [loginMutation]
  );

  const logout = useCallback(() => {
    return logoutMutation.mutateAsync();
  }, [logoutMutation]);

  return {
    ...authState,
    login,
    logout,
    isLoading: authState.isLoading || loginMutation.isPending || logoutMutation.isPending,
  };
};

