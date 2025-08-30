'use client';

import { useState, useEffect, useCallback } from 'react';
import { User, AuthState, LoginCredentials, SignupCredentials } from '@/types';
import { storageService } from '@/lib/storage';
import { generateId } from '@/lib/utils';

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Initialize auth state from storage
  useEffect(() => {
    const user = storageService.getUser();
    setAuthState({
      user,
      isAuthenticated: !!user,
      isLoading: false,
    });
  }, []);

  const login = useCallback(async (credentials: LoginCredentials): Promise<void> => {
    setAuthState(prev => ({ ...prev, isLoading: true }));
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real app, you would validate credentials against a backend
      // For demo purposes, we'll create a user from the email
      const user: User = {
        id: generateId(),
        email: credentials.email,
        name: credentials.email.split('@')[0],
      };
      
      storageService.saveUser(user);
      
      setAuthState({
        user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  }, []);

  const signup = useCallback(async (credentials: SignupCredentials): Promise<void> => {
    setAuthState(prev => ({ ...prev, isLoading: true }));
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real app, you would create the user in your backend
      const user: User = {
        id: generateId(),
        email: credentials.email,
        name: credentials.name,
      };
      
      storageService.saveUser(user);
      
      setAuthState({
        user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    storageService.clearAll();
    setAuthState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setAuthState(prev => {
      if (!prev.user) return prev;
      
      const updatedUser = { ...prev.user, ...updates };
      storageService.saveUser(updatedUser);
      
      return {
        ...prev,
        user: updatedUser,
      };
    });
  }, []);

  return {
    ...authState,
    login,
    signup,
    logout,
    updateUser,
  };
};