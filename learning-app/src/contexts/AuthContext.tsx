'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// 用户信息类型
export interface User {
  id: string;
  username: string;
  name: string;
  grade: string;
  email?: string;
  phone?: string;
  avatar?: string;
  lastLoginAt?: string;
  createdAt?: string;
}

// 认证上下文类型
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  register: (userData: {
    username: string;
    password: string;
    name: string;
    grade: string;
    email?: string;
    phone?: string;
  }) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => Promise<{ success: boolean; message: string }>;
}

// 创建认证上下文
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 认证提供者组件
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user;

  // 从localStorage恢复用户登录状态
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
      } catch (error) {
        console.error('解析用户信息失败:', error);
        localStorage.removeItem('user');
      }
    }
    setIsLoading(false);
  }, []);

  // 保存用户信息到localStorage
  const saveUserToStorage = (userData: User) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  // 登录函数
  const login = async (username: string, password: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const result = await response.json();

      if (result.success && result.data) {
        saveUserToStorage(result.data);
        return { success: true, message: result.message };
      } else {
        return { success: false, message: result.message || '登录失败' };
      }
    } catch (error) {
      console.error('登录错误:', error);
      return { success: false, message: '网络错误，请重试' };
    }
  };

  // 注册函数
  const register = async (userData: {
    username: string;
    password: string;
    name: string;
    grade: string;
    email?: string;
    phone?: string;
  }): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const result = await response.json();

      if (result.success && result.data) {
        saveUserToStorage(result.data);
        return { success: true, message: result.message };
      } else {
        return { success: false, message: result.message || '注册失败' };
      }
    } catch (error) {
      console.error('注册错误:', error);
      return { success: false, message: '网络错误，请重试' };
    }
  };

  // 退出登录
  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  // 更新用户信息
  const updateUser = async (userData: Partial<User>): Promise<{ success: boolean; message: string }> => {
    if (!user) {
      return { success: false, message: '用户未登录' };
    }

    try {
      const response = await fetch('/api/auth/user', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: user.id, ...userData }),
      });

      const result = await response.json();

      if (result.success && result.data) {
        const updatedUser = { ...user, ...result.data };
        saveUserToStorage(updatedUser);
        return { success: true, message: result.message };
      } else {
        return { success: false, message: result.message || '更新失败' };
      }
    } catch (error) {
      console.error('更新用户信息错误:', error);
      return { success: false, message: '网络错误，请重试' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// 使用认证上下文的Hook
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}