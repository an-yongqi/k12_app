'use client';

import { useState, useEffect } from 'react';
import LayoutWrapper from '@/components/LayoutWrapper';
import RadarChart from '@/components/learningReport/RadarChart';
import LineChart from '@/components/learningReport/LineChart';
import CollapsibleSection from '@/components/learningReport/CollapsibleSection';
import { useRouter } from 'next/navigation';
import { 
  ChartBarIcon, 
  TrophyIcon, 
  FireIcon, 
  AcademicCapIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
  BookOpenIcon,
  StarIcon,
  ExclamationTriangleIcon,
  ChevronRightIcon,
  UserIcon
} from '@heroicons/react/24/outline';

interface LearningReportData {
  period: string;
  studentId: string;
  subjectMetrics: Array<{
    subject: string;
    accuracy: number;
    practiceCount: number;
    progressSpeed: number;
    radarScore: number;
    totalQuestions: number;
    averageScore: number;
  }>;
  timeSeriesData: Array<{
    date: string;
    questionsCount: number;
    accuracy: number;
    knowledgeCoverage: number;
  }>;
  weakKnowledgePoints: Array<{
    knowledgePoint: string;
    subject: string;
    accuracy: number;
    totalAttempts: number;
    improvement: number;
  }>;
  strongKnowledgePoints: Array<{
    knowledgePoint: string;
    subject: string;
    accuracy: number;
    totalAttempts: number;
    mastery: number;
  }>;
  summary: {
    totalQuestions: number;
    averageAccuracy: number;
    studyTime: number;
    subjectsStudied: string[];
    topImprovingSubject: string;
    needsFocusSubject: string;
  };
  monthlyComparison?: {
    currentPeriod: string;
    previousPeriod: string;
    accuracyChange: number;
    questionsChange: number;
    subjectChanges: Record<string, number>;
  };
  personalizedAnalysis: {
    overallSummary: string;
    subjectAnalysis: {
      [subject: string]: {
        performance: string;
        recommendations: string[];
        improvementPlan: string;
      };
    };
    keyAchievements: string[];
    focusAreas: string[];
    nextSteps: Array<{
      priority: string;
      action: string;
      timeline: string;
    }>;
    motivationalMessage: string;
  };
}

export default function GrowthPage() {
  const [selectedPeriod, setSelectedPeriod] = useState('2024-12');
  const [reportData, setReportData] = useState<LearningReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // 生成可选的月份列表
  const availablePeriods = [
    '2024-12', '2024-11', '2024-10', '2024-09', 
    '2024-08', '2024-07', '2024-06', '2024-05'
  ].map(period => {
    const [year, month] = period.split('-');
    return {
      value: period,
      label: `${year}年${parseInt(month)}月`
    };
  });

  // 获取学习报告数据（直接使用与AI学习报告相同的API）
  const fetchReportData = async (period: string) => {
    setLoading(true);
    setError(null);
    
    try {
      // 使用模拟学生ID，与AI学习报告保持一致
      const studentId = 'mock-student-id';
      const response = await fetch(`/api/learning-reports?studentId=${studentId}&period=${period}`);
      
      if (!response.ok) {
        throw new Error('获取报告数据失败');
      }
      
      const result = await response.json();
      setReportData(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知错误');
      console.error('获取学习报告失败:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData(selectedPeriod);
  }, [selectedPeriod]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case '高': return 'text-red-600 bg-red-50';
      case '中': return 'text-yellow-600 bg-yellow-50';
      case '低': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-blue-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <LayoutWrapper>
        <div className="bg-white min-h-full p-4 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">正在加载学习数据...</p>
          </div>
        </div>
      </LayoutWrapper>
    );
  }

  if (error) {
    return (
      <LayoutWrapper>
        <div className="bg-white min-h-full p-4 flex items-center justify-center">
          <div className="text-center max-w-md">
            <ExclamationTriangleIcon className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">加载失败</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => fetchReportData(selectedPeriod)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              重试
            </button>
          </div>
        </div>
      </LayoutWrapper>
    );
  }

  return (
    <LayoutWrapper>
      <div className="bg-gray-50 min-h-full p-4">
        {/* 学习档案入口 */}
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <UserIcon className="w-8 h-8 text-white mr-3" />
              <div>
                <h2 className="text-lg font-bold text-white">学习档案</h2>
                <p className="text-purple-100 text-sm">查看详细的学习数据和能力分析</p>
              </div>
            </div>
            <button
              onClick={() => router.push('/growth/profile')}
              className="bg-white/20 backdrop-blur text-white px-4 py-2 rounded-lg flex items-center hover:bg-white/30 transition-colors"
            >
              查看详情
              <ChevronRightIcon className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>

        {/* 头部信息 */}
        <div className="bg-white rounded-xl p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-xl font-bold text-gray-900">学习报告</h1>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {availablePeriods.map(period => (
                <option key={period.value} value={period.value}>
                  {period.label}
                </option>
              ))}
            </select>
          </div>
          
          {reportData?.personalizedAnalysis?.overallSummary && (
            <p className="text-gray-700 text-sm leading-relaxed">
              {reportData.personalizedAnalysis.overallSummary}
            </p>
          )}
        </div>

        {/* 概览卡片 */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-white rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <BookOpenIcon className="w-5 h-5 text-blue-600" />
              <span className={`text-lg font-bold ${getScoreColor(reportData?.summary.averageAccuracy || 0)}`}>
                {reportData?.summary.averageAccuracy || 0}%
              </span>
            </div>
            <p className="text-gray-600 text-xs">平均正确率</p>
          </div>

          <div className="bg-white rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <FireIcon className="w-5 h-5 text-orange-600" />
              <span className="text-lg font-bold text-gray-900">
                {reportData?.summary.totalQuestions || 0}
              </span>
            </div>
            <p className="text-gray-600 text-xs">完成题目</p>
          </div>

          <div className="bg-white rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <ClockIcon className="w-5 h-5 text-green-600" />
              <span className="text-lg font-bold text-gray-900">
                {Math.round((reportData?.summary.studyTime || 0) / 60)}h
              </span>
            </div>
            <p className="text-gray-600 text-xs">学习时长</p>
          </div>

          <div className="bg-white rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <AcademicCapIcon className="w-5 h-5 text-purple-600" />
              <span className="text-lg font-bold text-gray-900">
                {reportData?.summary.subjectsStudied.length || 0}
              </span>
            </div>
            <p className="text-gray-600 text-xs">学习学科</p>
          </div>
        </div>

        {/* 学科雷达图 */}
        <CollapsibleSection 
          title="学科能力分析" 
          defaultExpanded={true}
          icon={<ChartBarIcon className="w-5 h-5 text-blue-600" />}
          badge={`${reportData?.subjectMetrics.length || 0}个学科`}
        >
          {reportData?.subjectMetrics && reportData.subjectMetrics.length > 0 ? (
            <RadarChart data={reportData.subjectMetrics} size={280} />
          ) : (
            <div className="text-center py-8 text-gray-500">
              <ChartBarIcon className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>暂无学科数据</p>
            </div>
          )}
        </CollapsibleSection>

        {/* 学习趋势 */}
        <CollapsibleSection 
          title="学习趋势" 
          icon={<ArrowTrendingUpIcon className="w-5 h-5 text-green-600" />}
        >
          {reportData?.timeSeriesData && reportData.timeSeriesData.length > 0 ? (
            <div className="space-y-4">
              <LineChart 
                data={reportData.timeSeriesData} 
                metric="questionsCount"
                height={150}
              />
              <LineChart 
                data={reportData.timeSeriesData} 
                metric="accuracy"
                height={150}
              />
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <ArrowTrendingUpIcon className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>暂无趋势数据</p>
            </div>
          )}
        </CollapsibleSection>

        {/* 学科详细分析 */}
        {reportData?.personalizedAnalysis?.subjectAnalysis && (
          <CollapsibleSection 
            title="学科详细分析" 
            icon={<AcademicCapIcon className="w-5 h-5 text-purple-600" />}
          >
            <div className="space-y-3">
              {Object.entries(reportData.personalizedAnalysis.subjectAnalysis).map(([subject, analysis]) => (
                <div key={subject} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{subject}</h4>
                    <ChevronRightIcon className="w-4 h-4 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-700 mb-2">{analysis.performance}</p>
                  <div className="space-y-1">
                    <p className="text-xs text-gray-600 font-medium">建议：</p>
                    {analysis.recommendations.map((rec, index) => (
                      <p key={index} className="text-xs text-gray-600 ml-2">• {rec}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleSection>
        )}

        {/* 薄弱知识点 */}
        {reportData?.weakKnowledgePoints && reportData.weakKnowledgePoints.length > 0 && (
          <CollapsibleSection 
            title="薄弱知识点" 
            badge={reportData.weakKnowledgePoints.length}
            icon={<ExclamationTriangleIcon className="w-5 h-5 text-red-600" />}
          >
            <div className="space-y-2">
              {reportData.weakKnowledgePoints.map((point, index) => (
                <div key={index} className="flex items-center justify-between bg-red-50 rounded-lg p-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{point.knowledgePoint}</p>
                    <p className="text-xs text-gray-600">{point.subject} • {point.totalAttempts}次尝试</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-lg font-bold ${getScoreColor(point.accuracy)}`}>
                      {point.accuracy}%
                    </span>
                    <p className="text-xs text-gray-600">正确率</p>
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleSection>
        )}

        {/* 下一步行动 */}
        {reportData?.personalizedAnalysis?.nextSteps && (
          <CollapsibleSection 
            title="下一步行动" 
            icon={<StarIcon className="w-5 h-5 text-yellow-600" />}
          >
            <div className="space-y-3">
              {reportData.personalizedAnalysis.nextSteps.map((step, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(step.priority)}`}>
                    {step.priority}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900 font-medium">{step.action}</p>
                    <p className="text-xs text-gray-600 mt-1">{step.timeline}</p>
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleSection>
        )}

        {/* 鼓励信息 */}
        {reportData?.personalizedAnalysis?.motivationalMessage && (
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl p-4">
            <div className="flex items-center space-x-2 mb-2">
              <TrophyIcon className="w-6 h-6" />
              <h3 className="font-medium">继续加油</h3>
            </div>
            <p className="text-sm leading-relaxed text-blue-50">
              {reportData.personalizedAnalysis.motivationalMessage}
            </p>
          </div>
        )}
      </div>
    </LayoutWrapper>
  );
}