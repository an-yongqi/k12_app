'use client';

import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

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

const SUBJECT_COLORS = {
  '数学': '#3B82F6',
  '语文': '#10B981', 
  '英语': '#F59E0B',
  '物理': '#EF4444',
  '化学': '#8B5CF6',
  '生物': '#06B6D4',
  '历史': '#84CC16',
  '地理': '#F97316',
  '政治': '#EC4899'
};

export default function LearningReport() {
  const [reportData, setReportData] = useState<LearningReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const studentId = 'mock-student-id'; // 实际应用中应从用户上下文获取
      const currentPeriod = new Date().toISOString().slice(0, 7); // 格式: 2024-12
      
      const response = await fetch(`/api/learning-reports?studentId=${studentId}&period=${currentPeriod}`);
      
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

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center justify-center h-48">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">加载学习报告中...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center justify-center h-48">
          <div className="text-center">
            <p className="text-red-600 text-sm mb-2">加载失败</p>
            <button 
              onClick={fetchReportData}
              className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
            >
              重试
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="text-center h-48 flex items-center justify-center">
          <p className="text-gray-500 text-sm">暂无学习报告数据</p>
        </div>
      </div>
    );
  }

  // 处理图表数据
  const monthlyData = reportData.timeSeriesData.map(item => {
    const date = new Date(item.date);
    return {
      month: `${date.getMonth() + 1}月`,
      ...reportData.subjectMetrics.reduce((acc, subject) => {
        acc[subject.subject] = item.accuracy; // 简化处理，使用平均正确率
        return acc;
      }, {} as any)
    };
  }).filter((_, index, array) => index % Math.ceil(array.length / 6) === 0); // 只显示6个数据点

  const subjectData = reportData.subjectMetrics.map(subject => ({
    name: subject.subject,
    value: subject.radarScore,
    color: SUBJECT_COLORS[subject.subject as keyof typeof SUBJECT_COLORS] || '#6B7280'
  }));

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-blue-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">学习报告</h3>
        <div className="text-sm text-gray-500">
          {reportData.period}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-blue-50 p-3 rounded-lg">
          <p className="text-sm text-gray-600">平均正确率</p>
          <p className={`text-lg font-bold ${getScoreColor(reportData.summary.averageAccuracy)}`}>
            {reportData.summary.averageAccuracy}%
          </p>
        </div>
        <div className="bg-green-50 p-3 rounded-lg">
          <p className="text-sm text-gray-600">完成题目</p>
          <p className="text-lg font-bold text-gray-900">
            {reportData.summary.totalQuestions}
          </p>
        </div>
      </div>

      {/* Score Trend */}
      {monthlyData.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3">学习趋势</h4>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="数学" stroke="#3B82F6" strokeWidth={2} dot={{ r: 2 }} />
                <Line type="monotone" dataKey="语文" stroke="#10B981" strokeWidth={2} dot={{ r: 2 }} />
                <Line type="monotone" dataKey="英语" stroke="#F59E0B" strokeWidth={2} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Subject Performance */}
      {subjectData.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3">学科能力</h4>
          <div className="grid grid-cols-2 gap-2">
            {subjectData.map((subject) => (
              <div key={subject.name} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                <div className="flex items-center">
                  <div 
                    className="w-3 h-3 rounded-full mr-2" 
                    style={{ backgroundColor: subject.color }}
                  />
                  <span className="text-sm font-medium text-gray-700">{subject.name}</span>
                </div>
                <span className={`text-sm font-bold ${getScoreColor(subject.value)}`}>
                  {subject.value}分
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weak Points */}
      {reportData.weakKnowledgePoints.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3">需加强知识点</h4>
          <div className="space-y-2">
            {reportData.weakKnowledgePoints.slice(0, 3).map((point, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-red-50 rounded-lg">
                <div className="flex-1">
                  <span className="text-sm font-medium text-gray-900">{point.knowledgePoint}</span>
                  <div className="text-xs text-gray-600">{point.subject}</div>
                </div>
                <span className={`text-sm font-medium ${getScoreColor(point.accuracy)}`}>
                  {point.accuracy}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Achievements */}
      {reportData.personalizedAnalysis?.keyAchievements && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">学习成就</h4>
          <div className="space-y-2">
            {reportData.personalizedAnalysis.keyAchievements.slice(0, 3).map((achievement, index) => (
              <div key={index} className="flex items-start">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5 mr-2"></div>
                <p className="text-sm text-gray-700 flex-1">{achievement}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}