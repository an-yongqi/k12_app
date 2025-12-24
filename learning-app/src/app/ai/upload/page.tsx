'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import LayoutWrapper from '@/components/LayoutWrapper';
import { CameraIcon, DocumentIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

interface FileUpload {
  file: File | null;
  preview: string;
  name: string;
}

const grades = ['小学一年级', '小学二年级', '小学三年级', '小学四年级', '小学五年级', '小学六年级', '初中一年级', '初中二年级', '初中三年级', '高中一年级', '高中二年级', '高中三年级'];
const subjects = ['数学', '语文', '英语', '物理', '化学', '生物', '历史', '地理', '政治'];

export default function UploadPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadData, setUploadData] = useState<FileUpload>({
    file: null,
    preview: '',
    name: ''
  });
  const [grade, setGrade] = useState('');
  const [subject, setSubject] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/') || file.type === 'application/pdf') {
        const reader = new FileReader();
        reader.onload = (e) => {
          setUploadData({
            file,
            preview: e.target?.result as string,
            name: file.name
          });
        };
        reader.readAsDataURL(file);
      } else {
        alert('请上传图片（PNG/JPG）或PDF文件');
      }
    }
  };

  const handleCamera = () => {
    fileInputRef.current?.click();
  };

  const handleUpload = async () => {
    if (!uploadData.file) {
      alert('请选择要上传的文件');
      return;
    }
    if (!grade) {
      alert('请选择年级');
      return;
    }
    if (!subject) {
      alert('请选择学科');
      return;
    }

    setIsUploading(true);
    
    const formData = new FormData();
    formData.append('file', uploadData.file);
    formData.append('grade', grade);
    formData.append('subject', subject);
    formData.append('fileName', uploadData.name || uploadData.file.name);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        router.push('/ai/upload/success');
      } else {
        alert('上传失败，请重试');
      }
    } catch (error) {
      alert('上传失败，请重试');
    } finally {
      setIsUploading(false);
    }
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
            <h1 className="text-lg font-semibold text-gray-900">拍照上传</h1>
          </div>
        </div>

        {/* Upload Area */}
        <div className="p-4">
          {!uploadData.file ? (
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
              <div className="flex flex-col items-center">
                <div className="bg-blue-100 p-4 rounded-full mb-4">
                  <CameraIcon className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">上传作业照片</h3>
                <p className="text-sm text-gray-500 mb-6">支持 PNG、JPG 格式图片或 PDF 文件</p>
                
                <div className="flex gap-4">
                  <button
                    onClick={handleCamera}
                    className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                  >
                    <CameraIcon className="w-5 h-5 mr-2" />
                    拍照上传
                  </button>
                  
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                  >
                    <DocumentIcon className="w-5 h-5 mr-2" />
                    选择文件
                  </button>
                </div>
              </div>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-4">
              {/* Preview */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                {uploadData.file.type === 'application/pdf' ? (
                  <div className="p-8 text-center">
                    <DocumentIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-sm text-gray-600">{uploadData.name}</p>
                  </div>
                ) : (
                  <img
                    src={uploadData.preview}
                    alt="Preview"
                    className="w-full h-64 object-contain bg-gray-50"
                  />
                )}
              </div>

              {/* File Info */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">文件名：{uploadData.name}</p>
                <p className="text-sm text-gray-600">
                  文件大小：{(uploadData.file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>

              {/* File Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">作业名称</label>
                <input
                  type="text"
                  value={uploadData.name}
                  onChange={(e) => setUploadData({ ...uploadData, name: e.target.value })}
                  placeholder="请输入作业名称（可选）"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Grade Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">选择年级</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">请选择年级</option>
                  {grades.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              {/* Subject Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">选择学科</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">请选择学科</option>
                  {subjects.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setUploadData({ file: null, preview: '', name: '' })}
                  className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                >
                  重新选择
                </button>
                <button
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isUploading ? '上传中...' : '确认上传'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </LayoutWrapper>
  );
}