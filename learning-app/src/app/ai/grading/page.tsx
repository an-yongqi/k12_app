'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import LayoutWrapper from '@/components/LayoutWrapper';
import { ArrowLeftIcon, ClockIcon, XCircleIcon, CheckCircleIcon, EyeIcon, ArrowPathIcon, DocumentIcon } from '@heroicons/react/24/outline';

interface GradingItem {
  id: string;
  grade: string;
  subject: string;
  submitTime: string;
  status: 'grading' | 'failed' | 'completed';
  score?: number;
  fileName: string;
  maxScore?: number;
  accuracy?: number;
  gradingResult?: any;
}

export default function GradingPage() {
  const router = useRouter();
  const [gradingList, setGradingList] = useState<GradingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGradingList();
  }, []);

  const loadGradingList = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/homework-submissions');
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const formattedList = data.data.map((item: any) => ({
            id: item.id,
            grade: item.grade,
            subject: item.subject,
            submitTime: new Date(item.submittedAt).toLocaleString('zh-CN', {
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit'
            }),
            status: item.status,
            score: item.totalScore,
            maxScore: item.maxScore,
            accuracy: item.accuracy,
            fileName: item.fileName,
            gradingResult: item.gradingResult,
            studentName: item.studentName
          }));
          setGradingList(formattedList);
        }
      } else {
        console.error('Failed to load grading list');
      }
    } catch (error) {
      console.error('Error loading grading list:', error);
    } finally {
      setLoading(false);
    }
  };

  // 定期刷新状态，特别是处理中的任务
  useEffect(() => {
    const interval = setInterval(() => {
      const hasPendingItems = gradingList.some(item => item.status === 'grading');
      if (hasPendingItems) {
        loadGradingList();
      }
    }, 5000); // 每5秒检查一次

    return () => clearInterval(interval);
  }, [gradingList]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'grading':
      case 'pending':
        return <ClockIcon className="w-5 h-5 text-yellow-600" />;
      case 'failed':
        return <XCircleIcon className="w-5 h-5 text-red-600" />;
      case 'completed':
        return <CheckCircleIcon className="w-5 h-5 text-green-600" />;
      default:
        return <ClockIcon className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'grading':
        return '批改中';
      case 'pending':
        return '等待批改';
      case 'failed':
        return '批改失败';
      case 'completed':
        return '已完成';
      default:
        return status;
    }
  };

  const handleViewResult = (id: string) => {
    router.push(`/ai/grading/result/${id}`);
  };

  const handleReupload = () => {
    router.push('/ai/upload');
  };

  if (loading) {
    return (
      <LayoutWrapper>
        <div className="bg-white min-h-full flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-500">加载中...</p>
          </div>
        </div>
      </LayoutWrapper>
    );
  }

  const completedCount = gradingList.filter(item => item.status === 'completed').length;
  const gradingCount = gradingList.filter(item => item.status === 'grading').length;
  const failedCount = gradingList.filter(item => item.status === 'failed').length;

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
            <h1 className="text-lg font-semibold text-gray-900">学习足迹</h1>
          </div>
        </div>

        {/* Statistics */}
        <div className="p-4 bg-gray-50">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{completedCount}</div>
              <div className="text-xs text-gray-600">已完成</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{gradingCount}</div>
              <div className="text-xs text-gray-600">批改中</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{failedCount}</div>
              <div className="text-xs text-gray-600">失败</div>
            </div>
          </div>
        </div>

        {/* Grading List */}
        <div className="p-4">
          <div className="space-y-3">
            {gradingList.map((item) => (
              <div key={item.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      {getStatusIcon(item.status)}
                      <span className={`ml-2 text-sm font-medium ${
                        item.status === 'grading' ? 'text-yellow-600' :
                        item.status === 'failed' ? 'text-red-600' : 'text-green-600'
                      }`}>
                        {getStatusText(item.status)}
                      </span>
                      {item.score !== undefined && (
                        <span className="ml-auto text-lg font-bold text-blue-600">
                          {item.score}{item.maxScore && `/${item.maxScore}`}分
                        </span>
                      )}
                    </div>
                    
                    <div className="space-y-1">
                      <div className="text-sm font-medium text-gray-900">{item.fileName}</div>
                      <div className="text-xs text-gray-500">
                        {item.grade} - {item.subject}
                      </div>
                      {item.accuracy !== undefined && item.status === 'completed' && (
                        <div className="text-xs text-green-600">
                          正确率：{item.accuracy}%
                        </div>
                      )}
                      <div className="text-xs text-gray-400">
                        提交时间：{item.submitTime}
                      </div>
                    </div>
                  </div>
                  
                  <div className="ml-4">
                    {item.status === 'completed' && (
                      <button
                        onClick={() => handleViewResult(item.id)}
                        className="flex items-center px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors duration-200"
                      >
                        <EyeIcon className="w-4 h-4 mr-1" />
                        查看
                      </button>
                    )}
                    {item.status === 'failed' && (
                      <button
                        onClick={handleReupload}
                        className="flex items-center px-3 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700 transition-colors duration-200"
                      >
                        <ArrowPathIcon className="w-4 h-4 mr-1" />
                        重新上传
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {gradingList.length === 0 && (
            <div className="text-center py-12">
              <div className="bg-gray-100 p-4 rounded-full mx-auto mb-4 w-16 h-16 flex items-center justify-center">
                <DocumentIcon className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">暂无批改记录</p>
              <button
                onClick={() => router.push('/ai/upload')}
                className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
              >
                开始上传
              </button>
            </div>
          )}
        </div>
      </div>
    </LayoutWrapper>
  );
}