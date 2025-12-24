import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/storage/database/db';
import { homeworkSubmissions } from '@/storage/database/shared/schema';
import { eq } from 'drizzle-orm';

// 生成模拟的gradingResult数据
function generateMockGradingResult(subject: string, totalScore: number, maxScore: number) {
  const questions = [];
  const questionCount = 10;
  const correctCount = Math.floor((totalScore / maxScore) * questionCount);
  
  for (let i = 1; i <= questionCount; i++) {
    const isCorrect = i <= correctCount;
    questions.push({
      questionIndex: i,
      questionContent: `第${i}题：${subject}题目内容示例`,
      userAnswer: isCorrect ? '正确答案' : '错误答案',
      correctAnswer: '正确答案',
      isCorrect: isCorrect,
      knowledgePoints: [`${subject}知识点${i}`, '基础概念'],
      explanation: `这是第${i}题的详细解析`,
      score: isCorrect ? (maxScore / questionCount) : 0,
      maxScore: maxScore / questionCount,
      confidence: 85 + Math.floor(Math.random() * 15)
    });
  }
  
  const weakKnowledgePoints = [];
  const strongKnowledgePoints = [];
  
  if (correctCount < questionCount) {
    weakKnowledgePoints.push('计算准确性', '解题步骤');
  }
  if (correctCount > questionCount * 0.7) {
    strongKnowledgePoints.push('基础概念', '公式应用');
  }
  
  return {
    totalScore: totalScore,
    maxScore: maxScore,
    accuracy: Math.round((totalScore / maxScore) * 100),
    questions: questions,
    summary: `本次${subject}作业总体表现${totalScore >= maxScore * 0.8 ? '优秀' : totalScore >= maxScore * 0.6 ? '良好' : '需要提高'}，${totalScore >= maxScore * 0.8 ? '继续保持' : '请加强薄弱知识点练习'}`,
    weakKnowledgePoints: weakKnowledgePoints,
    strongKnowledgePoints: strongKnowledgePoints,
    processingTime: 120
  };
}

export async function POST(request: NextRequest) {
  try {
    const db = await getDb();
    
    // 获取所有completed状态但没有gradingResult或gradingResult格式不正确的记录
    const submissions = await db
      .select()
      .from(homeworkSubmissions)
      .where(eq(homeworkSubmissions.status, 'completed'));
    
    console.log(`找到 ${submissions.length} 条已完成的记录`);
    
    let updatedCount = 0;
    
    for (const submission of submissions) {
      // 检查是否需要更新gradingResult
      const gradingResult = submission.gradingResult as any;
      if (!gradingResult || !gradingResult.questions) {
        const mockGradingResult = generateMockGradingResult(
          submission.subject,
          submission.totalScore || 85,
          submission.maxScore || 100
        );
        
        await db
          .update(homeworkSubmissions)
          .set({
            gradingResult: mockGradingResult,
            gradedAt: new Date()
          })
          .where(eq(homeworkSubmissions.id, submission.id));
        
        updatedCount++;
        console.log(`已更新记录 ${submission.id}: ${submission.fileName}`);
      }
    }
    
    return NextResponse.json({
      success: true,
      message: `成功更新 ${updatedCount} 条记录的gradingResult数据`
    });
    
  } catch (error) {
    console.error('更新gradingResult失败:', error);
    return NextResponse.json(
      { error: '更新gradingResult失败' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: '请使用POST请求来更新gradingResult数据'
  });
}