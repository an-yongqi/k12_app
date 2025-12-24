import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/storage/database/db';
import { homeworkSubmissions, students } from '@/storage/database/shared/schema';
import { eq, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const db = await getDb();
    
    // 获取最近10条作业提交记录
    const submissions = await db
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
        gradingResult: homeworkSubmissions.gradingResult,
        studentName: students.name,
      })
      .from(homeworkSubmissions)
      .leftJoin(students, eq(homeworkSubmissions.studentId, students.id))
      .orderBy(desc(homeworkSubmissions.submittedAt))
      .limit(10);
    
    return NextResponse.json({
      success: true,
      data: submissions,
      count: submissions.length
    });
  } catch (error) {
    console.error('获取作业提交记录失败:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '获取作业提交记录失败',
        details: error instanceof Error ? error.message : '未知错误'
      },
      { status: 500 }
    );
  }
}