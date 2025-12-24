import { NextRequest, NextResponse } from 'next/server';
import { studentManager, homeworkManager, gradingDetailManager } from '@/storage/database';
import { aiHomeworkGrader } from '@/services/aiHomeworkGrader';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const grade = formData.get('grade') as string;
    const subject = formData.get('subject') as string;
    const fileName = formData.get('fileName') as string;

    if (!file || !grade || !subject || !fileName) {
      return NextResponse.json(
        { error: '缺少必要参数' },
        { status: 400 }
      );
    }

    // 验证文件类型
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: '不支持的文件类型，请上传图片或PDF文件' },
        { status: 400 }
      );
    }

    // 创建或获取学生记录（这里简化处理，实际应该有认证机制）
    let student = await studentManager.getStudentByEmail('demo@example.com');
    if (!student) {
      student = await studentManager.createStudent({
        name: '演示学生',
        grade: '初中三年级',
        email: 'demo@example.com'
      });
    }

    // 保存文件（这里简化处理，实际应该保存到云存储）
    const savedFileName = `${Date.now()}_${fileName}`;
    const fileUrl = `/uploads/${savedFileName}`;

    // 创建作业提交记录
    const submission = await homeworkManager.createSubmission({
      studentId: student.id,
      fileName: savedFileName,
      fileUrl,
      fileType: file.type,
      fileSize: file.size,
      grade,
      subject,
      status: 'pending'
    });

    // 更新状态为批改中
    await homeworkManager.updateSubmissionStatus(submission.id, 'grading');

    // 异步调用AI批改
    processGradingAsync(submission.id, file, subject, grade, fileName);

    return NextResponse.json({
      success: true,
      submissionId: submission.id,
      message: '作业上传成功，正在AI批改中...'
    });

  } catch (error) {
    console.error('上传失败:', error);
    return NextResponse.json(
      { error: '上传失败，请重试' },
      { status: 500 }
    );
  }
}

async function processGradingAsync(submissionId: string, file: File, subject: string, grade: string, fileName: string) {
  try {
    console.log(`开始批改作业 ${submissionId}`);
    
    // 将文件转换为可访问的URL
    const imageUrl = `data:${file.type};base64,${await fileToBase64(file)}`;

    // 调用AI批改
    const gradingResult = await aiHomeworkGrader.gradeHomework({
      imageUrl,
      subject,
      grade,
      fileName
    });

    console.log(`AI批改完成 ${submissionId}, 总分: ${gradingResult.totalScore}`);

    // 暂时跳过批改详情保存，只更新主表
    console.log(`AI批改完成 ${submissionId}, 总分: ${gradingResult.totalScore}`);
    console.log(`题目数量: ${gradingResult.questions?.length || 0}`);
    
    // 将题目详情保存到gradingResult中但不单独存表
    if (gradingResult.questions && gradingResult.questions.length > 0) {
      console.log(`第一题: ${gradingResult.questions[0].questionContent}`);
    }

    // 更新作业提交状态为已完成
    await homeworkManager.updateSubmissionStatus(submissionId, 'completed', {
      totalScore: gradingResult.totalScore,
      maxScore: gradingResult.maxScore,
      accuracy: gradingResult.accuracy,
      gradingResult
    });

    console.log(`批改流程完成 ${submissionId}`);

  } catch (error) {
    console.error('批改失败:', error);
    
    // 更新为失败状态
    await homeworkManager.updateSubmissionStatus(submissionId, 'failed', {
      errorMessage: `AI批改失败: ${error instanceof Error ? error.message : '未知错误'}`
    });
  }
}

async function fileToBase64(file: File): Promise<string> {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  return buffer.toString('base64');
}