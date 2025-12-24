import { NextRequest, NextResponse } from 'next/server';
import { homeworkManager } from '@/storage/database';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const submission = await homeworkManager.getSubmissionById(id);
    
    if (!submission) {
      return NextResponse.json(
        { error: '批改记录不存在' },
        { status: 404 }
      );
    }

    // 格式化返回数据
    const result = {
      id: submission.id,
      fileName: submission.fileName,
      grade: submission.grade,
      subject: submission.subject,
      submitTime: submission.submittedAt.toISOString(),
      status: submission.status,
      totalScore: submission.totalScore,
      maxScore: submission.maxScore,
      accuracy: submission.accuracy,
      gradingResult: submission.gradingResult,
      errorMessage: submission.errorMessage,
      gradedAt: submission.gradedAt?.toISOString()
    };

    return NextResponse.json({
      success: true,
      result
    });

  } catch (error) {
    console.error('获取批改详情失败:', error);
    return NextResponse.json(
      { error: '获取批改详情失败' },
      { status: 500 }
    );
  }
}