'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import LayoutWrapper from '@/components/LayoutWrapper';
import { ArrowLeftIcon, AcademicCapIcon, ChartBarIcon } from '@heroicons/react/24/outline';

interface Subject {
  id: string;
  name: string;
  icon: string;
  color: string;
  weakPoints: number;
  totalProblems: number;
  accuracy: number;
}

const subjects: Subject[] = [
  {
    id: '1',
    name: '数学',
    icon: '📐',
    color: 'bg-blue-500',
    weakPoints: 3,
    totalProblems: 45,
    accuracy: 85
  },
  {
    id: '2',
    name: '物理',
    icon: '⚡',
    color: 'bg-purple-500',
    weakPoints: 2,
    totalProblems: 38,
    accuracy: 78
  },
  {
    id: '3',
    name: '化学',
    icon: '🧪',
    color: 'bg-green-500',
    weakPoints: 4,
    totalProblems: 52,
    accuracy: 72
  },
  {
    id: '4',
    name: '语文',
    icon: '📖',
    color: 'bg-red-500',
    weakPoints: 2,
    totalProblems: 41,
    accuracy: 88
  },
  {
    id: '5',
    name: '英语',
    icon: '🌍',
    color: 'bg-yellow-500',
    weakPoints: 3,
    totalProblems: 48,
    accuracy: 82
  },
  {
    id: '6',
    name: '生物',
    icon: '🧬',
    color: 'bg-indigo-500',
    weakPoints: 1,
    totalProblems: 35,
    accuracy: 90
  }
];

export default function PracticePage() {
  const router = useRouter();
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);

  const handleSubjectSelect = (subjectId: string) => {
    setSelectedSubject(subjectId);
    setTimeout(() => {
      router.push(`/ai/practice/${subjectId}`);
    }, 300);
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 85) return 'text-green-600 bg-green-50';
    if (accuracy >= 70) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getAccuracyText = (accuracy: number) => {
    if (accuracy >= 85) return '优秀';
    if (accuracy >= 70) return '良好';
    return '需加强';
  };

  return (
    <LayoutWrapper>
      <div className="bg-white min-h-full">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="flex items-center p-4">
            <button
              onClick={() => router.back()}
              className="mr-3 p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <ArrowLeftIcon className="w-5 h-5 text-gray-700" />
            </button>
            <h1 className="text-lg font-semibold text-gray-900">专项练习</h1>
          </div>
        </div>

        {/* Introduction */}
        <div className="p-4 bg-gradient-to-r from-purple-500 to-blue-500 text-white">
          <div className="flex items-center mb-2">
            <AcademicCapIcon className="w-6 h-6 mr-2" />
            <h2 className="text-lg font-semibold">智能专项练习</h2>
          </div>
          <p className="text-purple-100 text-sm">
            基于你的薄弱知识点，AI智能推荐针对性练习题，帮助你快速提升
          </p>
        </div>

        {/* Statistics */}
        <div className="p-4 bg-gray-50">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-3 rounded-lg border border-gray-200">
              <div className="flex items-center">
                <ChartBarIcon className="w-5 h-5 text-blue-500 mr-2" />
                <span className="text-sm text-gray-600">总练习题数</span>
              </div>
              <div className="text-xl font-bold text-gray-900 mt-1">
                {subjects.reduce((sum, subject) => sum + subject.totalProblems, 0)}
              </div>
            </div>
            
            <div className="bg-white p-3 rounded-lg border border-gray-200">
              <div className="flex items-center">
                <AcademicCapIcon className="w-5 h-5 text-green-500 mr-2" />
                <span className="text-sm text-gray-600">薄弱知识点</span>
              </div>
              <div className="text-xl font-bold text-gray-900 mt-1">
                {subjects.reduce((sum, subject) => sum + subject.weakPoints, 0)}
              </div>
            </div>
          </div>
        </div>

        {/* Subject List */}
        <div className="p-4">
          <h3 className="text-base font-semibold text-gray-900 mb-3">选择练习学科</h3>
          
          <div className="space-y-3">
            {subjects.map((subject) => (
              <button
                key={subject.id}
                onClick={() => handleSubjectSelect(subject.id)}
                className={`w-full bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200 text-left ${
                  selectedSubject === subject.id ? 'ring-2 ring-blue-500 shadow-md' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center flex-1">
                    <div className={`w-12 h-12 ${subject.color} rounded-lg flex items-center justify-center text-white text-xl mr-3`}>
                      {subject.icon}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center mb-1">
                        <h4 className="font-semibold text-gray-900 mr-2">{subject.name}</h4>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getAccuracyColor(subject.accuracy)}`}>
                          {getAccuracyText(subject.accuracy)}
                        </span>
                      </div>
                      
                      <div className="flex items-center text-xs text-gray-500 space-x-4">
                        <span>正确率 {subject.accuracy}%</span>
                        <span>薄弱点 {subject.weakPoints}个</span>
                        <span>已做 {subject.totalProblems}题</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-blue-500">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

          {/* Quick Actions */}
        <div className="p-4 border-t border-gray-200">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => router.push('/ai')}
              className="px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 text-sm font-medium"
            >
              返回首页
            </button>
            <button
              onClick={() => router.push('/ai/grading')}
              className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm font-medium"
            >
              查看批改
            </button>
          </div>
        </div>
      </div>
    </LayoutWrapper>
  );
}