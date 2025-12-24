import { NextRequest, NextResponse } from 'next/server';

// 模拟学习统计数据
const mockLearningStats = {
  overallStats: {
    totalHomework: 119,
    totalPractices: 226,
    totalQuestions: 1845,
    correctAnswers: 1523,
    averageScore: 85.5,
    averageAccuracy: 82.6,
    totalStudyTime: 9360, // 秒，约156分钟
    consecutiveDays: 12
  },
  subjectStats: [
    {
      subject: '语文',
      homeworkCount: 20,
      practiceCount: 38,
      averageScore: 85.2,
      averageAccuracy: 82.8,
      accuracy: 84.0,
      totalQuestions: 312,
      correctAnswers: 262
    },
    {
      subject: '数学',
      homeworkCount: 22,
      practiceCount: 42,
      averageScore: 92.1,
      averageAccuracy: 89.5,
      accuracy: 90.8,
      totalQuestions: 356,
      correctAnswers: 323
    },
    {
      subject: '英语',
      homeworkCount: 18,
      practiceCount: 34,
      averageScore: 78.6,
      averageAccuracy: 75.3,
      accuracy: 77.0,
      totalQuestions: 284,
      correctAnswers: 219
    },
    {
      subject: '物理',
      homeworkCount: 19,
      practiceCount: 36,
      averageScore: 88.4,
      averageAccuracy: 85.7,
      accuracy: 87.1,
      totalQuestions: 301,
      correctAnswers: 262
    },
    {
      subject: '化学',
      homeworkCount: 20,
      practiceCount: 38,
      averageScore: 82.3,
      averageAccuracy: 79.8,
      accuracy: 81.1,
      totalQuestions: 318,
      correctAnswers: 258
    },
    {
      subject: '生物',
      homeworkCount: 20,
      practiceCount: 38,
      averageScore: 76.8,
      averageAccuracy: 74.2,
      accuracy: 75.5,
      totalQuestions: 274,
      correctAnswers: 207
    }
  ],
  knowledgeStats: [
    {
      subject: '语文',
      totalKnowledgePoints: 5,
      averageMastery: 82.4,
      strongPoints: 3,
      weakPoints: 1
    },
    {
      subject: '数学',
      totalKnowledgePoints: 5,
      averageMastery: 90.8,
      strongPoints: 4,
      weakPoints: 0
    },
    {
      subject: '英语',
      totalKnowledgePoints: 5,
      averageMastery: 77.6,
      strongPoints: 2,
      weakPoints: 2
    },
    {
      subject: '物理',
      totalKnowledgePoints: 5,
      averageMastery: 86.9,
      strongPoints: 3,
      weakPoints: 1
    },
    {
      subject: '化学',
      totalKnowledgePoints: 5,
      averageMastery: 81.2,
      strongPoints: 3,
      weakPoints: 1
    },
    {
      subject: '生物',
      totalKnowledgePoints: 5,
      averageMastery: 75.8,
      strongPoints: 2,
      weakPoints: 2
    }
  ],
  monthlyTrend: [
    { month: '2024-08', homeworkCount: 15, averageScore: 82.3, studyHours: 45.2 },
    { month: '2024-09', homeworkCount: 18, averageScore: 84.7, studyHours: 52.8 },
    { month: '2024-10', homeworkCount: 16, averageScore: 86.1, studyHours: 48.5 },
    { month: '2024-11', homeworkCount: 21, averageScore: 87.9, studyHours: 61.3 },
    { month: '2024-12', homeworkCount: 20, averageScore: 85.5, studyHours: 58.6 }
  ],
  period: 'all',
  dateRange: {
    start: '2024-12-22',
    end: '2025-12-22'
  }
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'all';
    
    // 根据period调整数据范围
    let filteredData = { ...mockLearningStats };
    
    if (period === 'month') {
      filteredData.overallStats = {
        ...mockLearningStats.overallStats,
        totalHomework: 20,
        totalPractices: 38,
        totalQuestions: 308,
        correctAnswers: 255
      };
      filteredData.monthlyTrend = [mockLearningStats.monthlyTrend[mockLearningStats.monthlyTrend.length - 1]];
    } else if (period === 'quarter') {
      filteredData.monthlyTrend = mockLearningStats.monthlyTrend.slice(-3);
    }

    return NextResponse.json({
      success: true,
      data: filteredData
    });

  } catch (error) {
    console.error('获取学习统计失败:', error);
    return NextResponse.json(
      { 
        error: '获取学习统计失败', 
        message: error instanceof Error ? error.message : '未知错误' 
      },
      { status: 500 }
    );
  }
}