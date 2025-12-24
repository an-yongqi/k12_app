'use client';

import { useRouter } from 'next/navigation';
import LayoutWrapper from '@/components/LayoutWrapper';
import { ChartBarIcon, BookOpenIcon, SparklesIcon, ArrowTrendingUpIcon, UserIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

export default function HomePage() {
  const router = useRouter();

  const quickActions = [
    {
      title: '拍照上传',
      description: '拍摄或上传作业图片',
      icon: SparklesIcon,
      color: 'bg-blue-500',
      href: '/ai/upload'
    },
    {
      title: '查看批改',
      description: '查看历史批改结果',
      icon: BookOpenIcon,
      color: 'bg-green-500',
      href: '/ai/grading'
    },
    {
      title: '专项练习',
      description: '针对性强化训练',
      icon: ChartBarIcon,
      color: 'bg-purple-500',
      href: '/ai/practice'
    }
  ];

  const stats = [
    { label: '今日学习', value: '2h 15m', color: 'text-blue-600' },
    { label: '本周练习', value: '28 题', color: 'text-green-600' },
    { label: '正确率', value: '85%', color: 'text-purple-600' }
  ];

  return (
    <LayoutWrapper>
      <div className="bg-white min-h-full">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold">Hi，同学！</h1>
              <p className="text-blue-100 mt-1">今天也要努力学习哦 💪</p>
            </div>
            <div className="bg-white/20 p-3 rounded-full">
              <UserIcon className="w-6 h-6 text-white" />
            </div>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                <div className="text-blue-100 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="p-4">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">快速开始</h2>
          <div className="space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.title}
                  onClick={() => router.push(action.href)}
                  className="w-full flex items-center p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-all duration-200 active:scale-95 transform"
                >
                  <div className={`${action.color} p-3 rounded-lg mr-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-medium text-gray-900">{action.title}</div>
                    <div className="text-sm text-gray-500">{action.description}</div>
                  </div>
                  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="p-4">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">最近学习</h2>
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="bg-green-100 p-2 rounded-lg mr-3">
                    <CheckCircleIcon className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">数学作业批改完成</div>
                    <div className="text-xs text-gray-500">得分：92分</div>
                  </div>
                </div>
                <span className="text-xs text-gray-400">2小时前</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="bg-blue-100 p-2 rounded-lg mr-3">
                    <ArrowTrendingUpIcon className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">完成物理专项练习</div>
                    <div className="text-xs text-gray-500">正确率：85%</div>
                  </div>
                </div>
                <span className="text-xs text-gray-400">昨天</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </LayoutWrapper>
  );
}