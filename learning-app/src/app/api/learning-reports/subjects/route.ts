import { NextRequest, NextResponse } from 'next/server';
import { learningReportService } from '@/services/learningReportService';
import { aiAnalysisService } from '@/services/aiAnalysisService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');
    const period = searchParams.get('period');
    const subject = searchParams.get('subject');

    if (!studentId || !period || !subject) {
      return NextResponse.json(
        { error: '缺少必要参数: studentId, period 和 subject' },
        { status: 400 }
      );
    }

    // 生成完整报告数据
    const reportData = await learningReportService.generateMonthlyReport(studentId, period);
    
    // 找到指定学科的数据
    const subjectMetrics = reportData.subjectMetrics.find(m => m.subject === subject);
    const weakPoints = reportData.weakKnowledgePoints.filter(p => p.subject === subject);
    const strongPoints = reportData.strongKnowledgePoints.filter(p => p.subject === subject);

    if (!subjectMetrics) {
      return NextResponse.json(
        { error: '未找到该学科的数据' },
        { status: 404 }
      );
    }

    // 生成学科专项分析
    const subjectAnalysis = await aiAnalysisService.generateSubjectAnalysis(
      subject,
      subjectMetrics,
      weakPoints,
      strongPoints
    );

    return NextResponse.json({
      success: true,
      data: {
        subject,
        metrics: subjectMetrics,
        weakPoints,
        strongPoints,
        analysis: subjectAnalysis,
        timeSeriesData: reportData.timeSeriesData
      }
    });

  } catch (error) {
    console.error('获取学科分析失败:', error);
    return NextResponse.json(
      { error: '获取学科分析失败', message: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}