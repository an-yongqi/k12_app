'use client';

import { useRouter } from 'next/navigation';
import LayoutWrapper from '@/components/LayoutWrapper';
import { CheckCircleIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useEffect } from 'react';

export default function UploadSuccessPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/ai');
    }, 3000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <LayoutWrapper>
      <div className="bg-white min-h-full flex flex-col items-center justify-center p-8">
        <div className="text-center">
          <div className="bg-green-100 p-4 rounded-full mx-auto mb-4 w-16 h-16 flex items-center justify-center">
            <CheckCircleIcon className="w-8 h-8 text-green-600" />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-2">上传成功！</h2>
          <p className="text-gray-600 mb-6">作业正在AI批改中，完成后会通知您查看结果</p>
          
          <div className="space-y-3">
            <button
              onClick={() => router.push('/ai/grading')}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              查看批改进度
            </button>
            
            <button
              onClick={() => router.push('/ai')}
              className="w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200"
            >
              返回首页
            </button>
          </div>
          
          <p className="text-sm text-gray-500 mt-4">3秒后自动返回首页...</p>
        </div>
      </div>
    </LayoutWrapper>
  );
}