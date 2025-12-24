'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import LayoutWrapper from '@/components/LayoutWrapper';
import { ArrowLeftIcon, CheckCircleIcon, XCircleIcon, BookOpenIcon } from '@heroicons/react/24/outline';
import { useParams } from 'next/navigation';

interface QuestionResult {
  questionIndex: number;
  questionContent: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  knowledgePoints: string[];
  explanation: string;
  score: number;
  maxScore: number;
  confidence: number;
}

interface GradingResult {
  submission: {
    id: string;
    fileName: string;
    grade: string;
    subject: string;
    submittedAt: string;
    gradedAt: string;
    totalScore: number;
    maxScore: number;
    accuracy: number;
    status: string;
    errorMessage?: string;
    gradingResult?: {
      totalScore: number;
      maxScore: number;
      accuracy: number;
      questions: QuestionResult[];
      summary: string;
      weakKnowledgePoints: string[];
      strongKnowledgePoints: string[];
      processingTime: number;
    };
  };
  details: QuestionResult[];
  stats: {
    totalQuestions: number;
    correctQuestions: number;
    totalScore: number;
    maxScore: number;
    averageConfidence: number;
    knowledgePointCounts: Record<string, number>;
  };
}

export default function GradingResultPage() {
  const router = useRouter();
  const params = useParams();
  const [result, setResult] = useState<GradingResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      loadGradingResult(params.id as string);
    }
  }, [params.id]);

  const loadGradingResult = async (submissionId: string) => {
    try {
      setLoading(true);
      const response = await fetch('/api/grading', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ submissionId }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setResult(data.data);
        }
      } else {
        console.error('Failed to load grading result');
      }
    } catch (error) {
      console.error('Error loading grading result:', error);
    } finally {
      setLoading(false);
    }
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

  if (!result) {
    return (
      <LayoutWrapper>
        <div className="bg-white min-h-full flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 mb-4">未找到批改结果</p>
            <button
              onClick={() => router.push('/ai/grading')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              返回列表
            </button>
          </div>
        </div>
      </LayoutWrapper>
    );
  }

  const { submission, details, stats } = result;
  const isCompleted = submission.status === 'completed';
  const questions = submission.gradingResult?.questions || details;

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
            <h1 className="text-lg font-semibold text-gray-900">批改结果</h1>
          </div>
        </div>

        {isCompleted ? (
          <>
            {/* Score Overview */}
            <div className="p-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <div className="text-center">
                <div className="text-4xl font-bold mb-2">{submission.totalScore}</div>
                <div className="text-blue-100 mb-1">满分 {submission.maxScore} 分</div>
                <div className="text-blue-200 text-sm">正确率 {submission.accuracy}%</div>
              </div>
            </div>

            {/* File Info */}
            <div className="p-4 bg-gray-50">
              <div className="text-sm text-gray-600 space-y-1">
                <div>文件：{submission.fileName}</div>
                <div>年级：{submission.grade} | 学科：{submission.subject}</div>
                <div>提交时间：{new Date(submission.submittedAt).toLocaleString('zh-CN')}</div>
                <div>完成时间：{submission.gradedAt ? new Date(submission.gradedAt).toLocaleString('zh-CN') : '尚未完成'}</div>
              </div>
            </div>

            {/* Summary */}
            {submission.gradingResult?.summary && (
              <div className="p-4 bg-blue-50">
                <h3 className="font-medium text-gray-900 mb-2">整体评价</h3>
                <p className="text-sm text-gray-700">{submission.gradingResult.summary}</p>
              </div>
            )}

            {/* Questions Analysis */}
            <div className="p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">题目解析</h2>
              
              <div className="space-y-4">
                {questions.map((question, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center">
                        <span className="text-sm font-medium text-gray-500 mr-3">
                          第{question.questionIndex}题
                        </span>
                        {question.isCorrect ? (
                          <div className="flex items-center text-green-600">
                            <CheckCircleIcon className="w-5 h-5 mr-1" />
                            <span className="text-sm font-medium">正确</span>
                          </div>
                        ) : (
                          <div className="flex items-center text-red-600">
                            <XCircleIcon className="w-5 h-5 mr-1" />
                            <span className="text-sm font-medium">错误</span>
                          </div>
                        )}
                        <span className="ml-3 text-sm font-medium text-gray-700">
                          {question.score}/{question.maxScore}分
                        </span>
                      </div>
                      {question.confidence && (
                        <span className="text-xs text-gray-500">
                          置信度: {question.confidence}%
                        </span>
                      )}
                    </div>

                    <div className="space-y-3 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">题目：</span>
                        <span className="text-gray-900">{question.questionContent}</span>
                      </div>
                      
                      {question.userAnswer && (
                        <div>
                          <span className="font-medium text-gray-700">你的答案：</span>
                          <span className={question.isCorrect ? 'text-green-600' : 'text-red-600'}>
                            {question.userAnswer}
                          </span>
                        </div>
                      )}
                      
                      {!question.isCorrect && question.correctAnswer && (
                        <div>
                          <span className="font-medium text-gray-700">正确答案：</span>
                          <span className="text-green-600">{question.correctAnswer}</span>
                        </div>
                      )}
                      
                      {question.knowledgePoints && question.knowledgePoints.length > 0 && (
                        <div>
                          <span className="font-medium text-gray-700">知识点：</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {question.knowledgePoints.map((point, kpIndex) => (
                              <span key={kpIndex} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                                {point}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {question.explanation && (
                        <div>
                          <span className="font-medium text-gray-700">解析：</span>
                          <span className="text-gray-900">{question.explanation}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Weak Points & Suggestions */}
            <div className="p-4 border-t border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">学习建议</h2>
              
              {/* Weak Knowledge Points */}
              {submission.gradingResult?.weakKnowledgePoints && submission.gradingResult.weakKnowledgePoints.length > 0 && (
                <div className="mb-4">
                  <div className="flex items-center mb-2">
                    <BookOpenIcon className="w-5 h-5 text-orange-500 mr-2" />
                    <span className="font-medium text-gray-700">薄弱知识点</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {submission.gradingResult.weakKnowledgePoints.map((point, index) => (
                      <span key={index} className="px-3 py-1 bg-orange-100 text-orange-700 text-sm rounded-full">
                        {point}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Strong Knowledge Points */}
              {submission.gradingResult?.strongKnowledgePoints && submission.gradingResult.strongKnowledgePoints.length > 0 && (
                <div className="mb-4">
                  <div className="flex items-center mb-2">
                    <BookOpenIcon className="w-5 h-5 text-green-500 mr-2" />
                    <span className="font-medium text-gray-700">掌握较好的知识点</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {submission.gradingResult.strongKnowledgePoints.map((point, index) => (
                      <span key={index} className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
                        {point}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="p-4 border-t border-gray-200 space-y-3">
              <button
                onClick={() => router.push('/ai/practice')}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
              >
                针对性练习
              </button>
              <button
                onClick={() => router.push('/ai/grading')}
                className="w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200"
              >
                返回列表
              </button>
            </div>
          </>
        ) : (
          // Failed status
          <div className="p-6 text-center">
            <XCircleIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">批改失败</h3>
            <p className="text-gray-600 mb-4">
              {submission.errorMessage || '批改过程中出现问题，请重新上传作业'}
            </p>
            <div className="space-y-3">
              <button
                onClick={() => router.push('/ai/upload')}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
              >
                重新上传
              </button>
              <button
                onClick={() => router.push('/ai/grading')}
                className="w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200"
              >
                返回列表
              </button>
            </div>
          </div>
        )}
      </div>
    </LayoutWrapper>
  );
}