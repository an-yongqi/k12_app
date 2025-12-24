'use client';

import { useState } from 'react';
import { CameraIcon, DocumentTextIcon, AcademicCapIcon } from '@heroicons/react/24/outline';
import { useRouter } from 'next/navigation';
import LayoutWrapper from '@/components/LayoutWrapper';
import LearningReport from '@/components/LearningReport';

export default function AIPage() {
  const router = useRouter();
  const [showReport, setShowReport] = useState(false);

  const features = [
    {
      title: '拍照上传',
      description: '拍摄或上传作业图片',
      icon: CameraIcon,
      color: 'bg-blue-500',
      onClick: () => router.push('/ai/upload')
    },
    {
      title: '学习足迹',
      description: '查看学习历程记录',
      icon: DocumentTextIcon,
      color: 'bg-green-500',
      onClick: () => router.push('/ai/grading')
    },
    {
      title: '专项练习',
      description: '针对性强化训练',
      icon: AcademicCapIcon,
      color: 'bg-purple-500',
      onClick: () => router.push('/ai/practice')
    }
  ];

  return (
    <LayoutWrapper>
      <div className="bg-white">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6">
          <h1 className="text-2xl font-bold">AI学习助手</h1>
          <p className="text-blue-100 mt-1">智能批改，精准提升</p>
        </div>

        {/* Feature Buttons */}
        <div className="p-4">
          <div className="grid grid-cols-3 gap-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <button
                  key={feature.title}
                  onClick={feature.onClick}
                  className="flex flex-col items-center p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200 active:scale-95 transform"
                >
                  <div className={`${feature.color} p-3 rounded-lg mb-2`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-900">{feature.title}</span>
                  <span className="text-xs text-gray-500 mt-1 text-center">{feature.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Learning Report Toggle */}
        <div className="px-4 pb-4">
          <button
            onClick={() => setShowReport(!showReport)}
            className="w-full flex items-center justify-between p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center">
              <div className="bg-orange-500 p-2 rounded-lg mr-3">
                <AcademicCapIcon className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <span className="text-sm font-medium text-gray-900">学习报告</span>
                <span className="text-xs text-gray-500 block">查看详细学习分析</span>
              </div>
            </div>
            <svg
              className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${showReport ? 'rotate-180' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        {/* Learning Report Content */}
        {showReport && (
          <div className="px-4 pb-4">
            <LearningReport />
          </div>
        )}
      </div>
    </LayoutWrapper>
  );
}