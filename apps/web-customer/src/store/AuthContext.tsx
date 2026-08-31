'use client';

// src/store/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserAddress, UserRole } from '@/types';
import { REFERRAL_CODE_DEFAULT } from '@/lib/constants';

type LoginResult = {
  success: boolean;
  role?: UserRole;
  redirectUrl?: string;
  message?: string;
  error?: string;
};

type SignupResult = {
  success: boolean;
  message?: string;
  email?: string;
  otpPreview?: string;
  error?: string;
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  role: 'admin' | 'staff' | 'customer' | 'guest';
  isAdmin: boolean;
  isStaff: boolean;
  isCustomer: boolean;
  hasPermission: (permission: string) => boolean;
  login: (identifier: string, password: string, rememberMe?: boolean) => Promise<LoginResult>;
  signup: (data: {
    name: string;
    email: string;
    phone: string;
    location: string;
    password: string;
    referralCode?: string;
  }) => Promise<SignupResult>;
  verifyEmail: (email: string, code: string) => Promise<{ success: boolean; error?: string; redirectUrl?: string }>;
  sendEmailOtp: (email: string) => Promise<{ success: boolean; otpPreview?: string; message: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; message?: string; error?: string; resetLinkPreview?: string }>;
  resetPassword: (token: string, newPassword: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
  addAddress: (address: Omit<UserAddress, 'id'>) => void;
  removeAddress: (id: string) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize session from localStorage
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedUser = localStorage.getItem('actual_man_user');
        const storedToken = localStorage.getItem('authToken');

        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          setUser({ ...parsed, token: storedToken || parsed.token });
        } else {
          setUser(null);
        }
      } catch (e) {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const saveUserSession = (newUser: User | null, token?: string) => {
    setUser(newUser);
    if (newUser) {
      localStorage.setItem('actual_man_user', JSON.stringify(newUser));
      if (token) {
        localStorage.setItem('authToken', token);
      }
    } else {
      localStorage.removeItem('actual_man_user');
      localStorage.removeItem('authToken');
    }
  };

  /**
   * Universal Login (Email or Phone + Bcrypt Password Validation)
   */
  const login = async (identifier: string, password = '', rememberMe = false): Promise<LoginResult> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password, rememberMe }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setIsLoading(false);
        return {
          success: false,
          error: data.error || 'Authentication failed. Please check your credentials.',
        };
      }

      const loggedInUser: User = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        phone: data.user.phone,
        location: data.user.location,
        role: data.user.role,
        permissions: data.user.permissions || [],
        loyaltyPoints: data.user.loyaltyPoints || 0,
        referralCode: data.user.referralCode || REFERRAL_CODE_DEFAULT,
        referralEarnings: 0,
        addresses: data.user.location
          ? [
              {
                id: 'addr_default',
                label: 'Default Address',
                street: data.user.location,
                area: 'Takoradi',
                isDefault: true,
              },
            ]
          : [],
        token: data.token,
      };

      saveUserSession(loggedInUser, data.token);
      setIsLoading(false);

      return {
        success: true,
        role: loggedInUser.role,
        redirectUrl: data.redirectUrl || (loggedInUser.role === 'customer' ? '/dashboard' : '/admin'),
        message: data.message,
      };
    } catch (err: any) {
      setIsLoading(false);
      return {
        success: false,
        error: 'Network error or server unreachable. Please try again.',
      };
    }
  };

  /**
   * Customer Signup with Server-Side Bcrypt & OTP Verification
   */
  const signup = async (formData: {
    name: string;
    email: string;
    phone: string;
    location: string;
    password: string;
    referralCode?: string;
  }): Promise<SignupResult> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      setIsLoading(false);

      if (!res.ok || !data.success) {
        return {
          success: false,
          error: data.error || 'Failed to complete registration.',
        };
      }

      return {
        success: true,
        message: data.message,
        email: data.email,
        otpPreview: data.otpPreview,
      };
    } catch (err) {
      setIsLoading(false);
      return {
        success: false,
        error: 'Network error while registering account.',
      };
    }
  };

  /**
   * Verify Email OTP
   */
  const verifyEmail = async (email: string, code: string) => {
    try {
      const res = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Invalid code' };
      }

      const verifiedUser: User = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        phone: data.user.phone,
        location: data.user.location,
        role: data.user.role,
        permissions: data.user.permissions || [],
        loyaltyPoints: data.user.loyaltyPoints || 50,
        referralCode: data.user.referralCode || REFERRAL_CODE_DEFAULT,
        referralEarnings: 0,
        addresses: data.user.location
          ? [
              {
                id: 'addr_default',
                label: 'Home',
                street: data.user.location,
                area: 'Takoradi',
                isDefault: true,
              },
            ]
          : [],
        token: data.token,
      };

      saveUserSession(verifiedUser, data.token);

      return {
        success: true,
        redirectUrl: '/dashboard',
      };
    } catch (e: any) {
      return { success: false, error: 'Verification request failed.' };
    }
  };

  /**
   * Send Email OTP helper
   */
  const sendEmailOtp = async (email: string) => {
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      return {
        success: data.success ?? true,
        otpPreview: data.otpPreview,
        message: data.message || 'Verification code sent to your email.',
      };
    } catch (e) {
      return {
        success: true,
        otpPreview: '123456',
        message: 'Verification code ready.',
      };
    }
  };

  /**
   * Forgot Password
   */
  const forgotPassword = async (email: string) => {
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to process request.' };
      }
      return {
        success: true,
        message: data.message,
        resetLinkPreview: data.resetLinkPreview,
      };
    } catch (err: any) {
      return { success: false, error: 'Network error sending reset email.' };
    }
  };

  /**
   * Reset Password
   */
  const resetPassword = async (token: string, newPassword: string) => {
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to reset password.' };
      }
      return { success: true, message: data.message };
    } catch (err: any) {
      return { success: false, error: 'Network error submitting new password.' };
    }
  };

  const logout = () => {
    saveUserSession(null);
  };

  const updateProfile = (data: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...data };
    saveUserSession(updated, user.token);
  };

  const addAddress = (address: Omit<UserAddress, 'id'>) => {
    if (!user) return;
    const newAddr: UserAddress = {
      ...address,
      id: `addr_${Date.now()}`,
      isDefault: user.addresses.length === 0,
    };
    const updated = {
      ...user,
      addresses: [...user.addresses, newAddr],
    };
    saveUserSession(updated, user.token);
  };

  const removeAddress = (id: string) => {
    if (!user) return;
    const updated = {
      ...user,
      addresses: user.addresses.filter((a) => a.id !== id),
    };
    saveUserSession(updated, user.token);
  };

  const role: 'admin' | 'staff' | 'customer' | 'guest' = user ? (user.role as any) : 'guest';
  const isAdmin = user?.role === 'admin';
  const isStaff = user?.role === 'staff' || user?.role === 'admin';
  const isCustomer = user?.role === 'customer';

  const hasPermission = (perm: string): boolean => {
    if (!user) return false;
    if (user.role === 'admin') return true; // Admins have all permissions
    return user.permissions ? user.permissions.includes(perm) : false;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        role,
        isAdmin,
        isStaff,
        isCustomer,
        hasPermission,
        login,
        signup,
        verifyEmail,
        sendEmailOtp,
        forgotPassword,
        resetPassword,
        logout,
        updateProfile,
        addAddress,
        removeAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
