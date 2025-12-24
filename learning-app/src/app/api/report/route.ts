import { NextRequest, NextResponse } from 'next/server';
import { studentManager, homeworkManager, practiceManager, knowledgePointManager, reportManager } from '@/storage/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'monthly';
    const period = searchParams.get('period');

    // 获取学生信息
    let student = await studentManager.getStudentByEmail('demo@example.com');
    if (!student) {
      return NextResponse.json(
        { error: '学生不存在' },
        { status: 404 }
      );
    }

    // 获取或生成报告
    let report;
    if (type === 'monthly') {
      const currentPeriod = period || new Date().toISOString().slice(0, 7); // YYYY-MM
      report = await reportManager.getLatestMonthlyReport(student.id, currentPeriod);
      
      if (!report) {
        report = await reportManager.generateMonthlyReport(student.id, currentPeriod);
      }
    } else if (type === 'yearly') {
      const currentPeriod = period || new Date().getFullYear().toString(); // YYYY
      report = await reportManager.getLatestYearlyReport(student.id, currentPeriod);
      
      if (!report) {
        report = await reportManager.generateYearlyReport(student.id, currentPeriod);
      }
    } else {
      return NextResponse.json(
        { error: '不支持的报告类型' },
        { status: 400 }
      );
    }

    // 获取统计数据
    const [homeworkStats, practiceStats, knowledgeStats] = await Promise.all([
      homeworkManager.getSubmissionStats(student.id),
      practiceManager.getStudentPracticeStats(student.id),
      knowledgePointManager.getStudentWeakKnowledgePoints(student.id, { subject: '', limit: 10 })
    ]);

    return NextResponse.json({
      success: true,
      report,
      stats: {
        homework: homeworkStats,
        practice: practiceStats,
        weakKnowledgePoints: knowledgeStats.length,
        totalKnowledgePoints: await getTotalKnowledgePoints(student.id)
      }
    });

  } catch (error) {
    console.error('获取学习报告失败:', error);
    return NextResponse.json(
      { error: '获取学习报告失败' },
      { status: 500 }
    );
  }
}

async function getTotalKnowledgePoints(studentId: string): Promise<number> {
  // 这里应该查询该学生所有学科的知识点总数
  // 为简化示例，返回一个固定值
  return 25;
}