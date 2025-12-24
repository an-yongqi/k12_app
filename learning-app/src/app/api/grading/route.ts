import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/storage/database/db';
import { homeworkSubmissions, students } from '@/storage/database/shared/schema';
import { eq, desc } from 'drizzle-orm';

// 获取批改列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');
    const subject = searchParams.get('subject');
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '20');

    const db = await getDb();
    
    let submissions;
    
    if (studentId && studentId !== 'all') {
      // 如果指定了特定的studentId，获取该学生的提交记录
      submissions = await db
        .select({
          id: homeworkSubmissions.id,
          fileName: homeworkSubmissions.fileName,
          subject: homeworkSubmissions.subject,
          grade: homeworkSubmissions.grade,
          status: homeworkSubmissions.status,
          totalScore: homeworkSubmissions.totalScore,
          maxScore: homeworkSubmissions.maxScore,
          accuracy: homeworkSubmissions.accuracy,
          submittedAt: homeworkSubmissions.submittedAt,
          gradedAt: homeworkSubmissions.gradedAt,
          errorMessage: homeworkSubmissions.errorMessage,
          gradingResult: homeworkSubmissions.gradingResult,
          studentName: students.name,
        })
        .from(homeworkSubmissions)
        .leftJoin(students, eq(homeworkSubmissions.studentId, students.id))
        .where(eq(homeworkSubmissions.studentId, studentId))
        .orderBy(desc(homeworkSubmissions.submittedAt))
        .limit(limit);
    } else {
      // 获取所有提交记录
      submissions = await db
        .select({
          id: homeworkSubmissions.id,
          fileName: homeworkSubmissions.fileName,
          subject: homeworkSubmissions.subject,
          grade: homeworkSubmissions.grade,
          status: homeworkSubmissions.status,
          totalScore: homeworkSubmissions.totalScore,
          maxScore: homeworkSubmissions.maxScore,
          accuracy: homeworkSubmissions.accuracy,
          submittedAt: homeworkSubmissions.submittedAt,
          gradedAt: homeworkSubmissions.gradedAt,
          errorMessage: homeworkSubmissions.errorMessage,
          gradingResult: homeworkSubmissions.gradingResult,
          studentName: students.name,
        })
        .from(homeworkSubmissions)
        .leftJoin(students, eq(homeworkSubmissions.studentId, students.id))
        .orderBy(desc(homeworkSubmissions.submittedAt))
        .limit(limit);
    }

    return NextResponse.json({
      success: true,
      data: submissions
    });

  } catch (error) {
    console.error('获取批改列表失败:', error);
    return NextResponse.json(
      { error: '获取批改列表失败' },
      { status: 500 }
    );
  }
}

// 获取单个批改详情
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { submissionId } = body;

    if (!submissionId) {
      return NextResponse.json(
        { error: '缺少submissionId' },
        { status: 400 }
      );
    }

    // 直接查询数据库获取提交记录
    const db = await getDb();
    const [submission] = await db
      .select()
      .from(homeworkSubmissions)
      .where(eq(homeworkSubmissions.id, submissionId));
    
    if (!submission) {
      return NextResponse.json(
        { error: '批改记录不存在' },
        { status: 404 }
      );
    }

    // 处理提交记录，确保日期字段格式正确
    const processedSubmission = {
      ...submission,
      gradedAt: submission.gradedAt ? new Date(submission.gradedAt).toISOString() : new Date().toISOString(),
      submittedAt: new Date(submission.submittedAt).toISOString()
    };

    // 从gradingResult中提取题目详情，如果不存在则使用空数组
    const gradingResult = submission.gradingResult as any;
    const questions = gradingResult?.questions || [];
    
    return NextResponse.json({
      success: true,
      data: {
        submission: processedSubmission,
        details: questions,
        stats: submission.gradingResult ? {
          totalQuestions: questions.length,
          correctQuestions: questions.filter((q: any) => q.isCorrect).length,
          totalScore: submission.totalScore || 0,
          maxScore: submission.maxScore || 0,
          averageConfidence: questions.reduce((sum: number, q: any) => sum + (q.confidence || 0), 0) / questions.length,
          knowledgePointCounts: {} // 可以从questions中计算
        } : null
      }
    });

  } catch (error) {
    console.error('获取批改详情失败:', error);
    return NextResponse.json(
      { error: '获取批改详情失败' },
      { status: 500 }
    );
  }
}