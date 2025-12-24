'use client';

import LayoutWrapper from '@/components/LayoutWrapper';
import { BookOpenIcon, ChartBarIcon, ClockIcon } from '@heroicons/react/24/outline';

export default function StudyPage() {
  return (
    <LayoutWrapper>
      <div className="bg-white min-h-full p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">学习中心</h1>
        
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl">
            <BookOpenIcon className="w-8 h-8 mb-3" />
            <h2 className="text-xl font-semibold mb-2">今日学习</h2>
            <p className="text-blue-100">继续你未完成的学习任务</p>
          </div>
          
          <div className="bg-white border border-gray-200 p-6 rounded-xl">
            <div className="flex items-center mb-4">
              <ChartBarIcon className="w-6 h-6 text-green-600 mr-3" />
              <h3 className="text-lg font-medium text-gray-900">学习进度</h3>
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>数学</span>
                  <span>75%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '75%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>物理</span>
                  <span>60%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: '60%' }} />
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white border border-gray-200 p-6 rounded-xl">
            <div className="flex items-center mb-4">
              <ClockIcon className="w-6 h-6 text-purple-600 mr-3" />
              <h3 className="text-lg font-medium text-gray-900">学习时长</h3>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-2">2h 15m</div>
            <p className="text-gray-600 text-sm">今日累计学习时间</p>
          </div>
        </div>
      </div>
    </LayoutWrapper>
  );
}