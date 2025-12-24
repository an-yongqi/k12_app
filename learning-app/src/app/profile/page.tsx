'use client';

import { useState } from 'react';
import LayoutWrapper from '@/components/LayoutWrapper';
import AuthModal from '@/components/AuthModal';
import { useAuth } from '@/contexts/AuthContext';
import { 
  UserIcon, 
  CogIcon, 
  QuestionMarkCircleIcon, 
  ArrowRightOnRectangleIcon,
  UserPlusIcon 
} from '@heroicons/react/24/outline';

export default function ProfilePage() {
  const { user, isAuthenticated, logout } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const handleLogin = () => {
    setAuthMode('login');
    setShowAuthModal(true);
  };

  const handleRegister = () => {
    setAuthMode('register');
    setShowAuthModal(true);
  };

  const handleLogout = () => {
    if (window.confirm('确定要退出登录吗？')) {
      logout();
    }
  };

  return (
    <LayoutWrapper>
      <div className="bg-white min-h-full">
        {isAuthenticated && user ? (
          <>
            {/* Profile Header */}
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6">
              <div className="flex items-center">
                <div className="bg-white/20 p-4 rounded-full mr-4">
                  <UserIcon className="w-12 h-12 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">{user.name}</h2>
                  <p className="text-purple-100">{user.grade}</p>
                  <p className="text-purple-200 text-sm">@{user.username}</p>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="p-4">
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors duration-200">
                  <div className="flex items-center">
                    <UserIcon className="w-5 h-5 text-gray-600 mr-3" />
                    <span className="text-gray-900">个人信息</span>
                  </div>
                  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
                
                <div className="border-t border-gray-200" />
                
                <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors duration-200">
                  <div className="flex items-center">
                    <CogIcon className="w-5 h-5 text-gray-600 mr-3" />
                    <span className="text-gray-900">设置</span>
                  </div>
                  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
                
                <div className="border-t border-gray-200" />
                
                <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors duration-200">
                  <div className="flex items-center">
                    <QuestionMarkCircleIcon className="w-5 h-5 text-gray-600 mr-3" />
                    <span className="text-gray-900">帮助与反馈</span>
                  </div>
                  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
              
              <button 
                onClick={handleLogout}
                className="w-full mt-4 flex items-center justify-center p-4 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors duration-200"
              >
                <ArrowRightOnRectangleIcon className="w-5 h-5 mr-2" />
                <span className="font-medium">退出登录</span>
              </button>
            </div>
          </>
        ) : (
          <div className="p-6">
            <div className="text-center py-12">
              <div className="bg-purple-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserIcon className="w-10 h-10 text-purple-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">未登录</h2>
              <p className="text-gray-600 mb-6">登录或注册后，享受更多学习功能</p>
              
              <div className="space-y-3">
                <button
                  onClick={handleLogin}
                  className="w-full flex items-center justify-center py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-200"
                >
                  <ArrowRightOnRectangleIcon className="w-5 h-5 mr-2" />
                  登录
                </button>
                
                <button
                  onClick={handleRegister}
                  className="w-full flex items-center justify-center py-3 border-2 border-purple-500 text-purple-600 rounded-lg font-medium hover:bg-purple-50 transition-all duration-200"
                >
                  <UserPlusIcon className="w-5 h-5 mr-2" />
                  注册新账号
                </button>
              </div>

              {/* Test Accounts Preview */}
              <div className="mt-8 p-4 bg-gray-50 rounded-lg text-left">
                <p className="text-sm font-medium text-gray-900 mb-2">测试账号预览：</p>
                <div className="text-xs text-gray-600 space-y-1">
                  <p>• student1 / 123456 - 张三</p>
                  <p>• student2 / 123456 - 李四</p>
                  <p>• student3 / 123456 - 王五</p>
                  <p>点击登录可查看更多测试账号</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Auth Modal */}
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          initialMode={authMode}
        />
      </div>
    </LayoutWrapper>
  );
}