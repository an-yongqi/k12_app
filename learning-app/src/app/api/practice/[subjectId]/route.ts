import { NextRequest, NextResponse } from 'next/server';
import { studentManager, questionManager, practiceManager, knowledgePointManager } from '@/storage/database';
import { aiHomeworkGrader } from '@/services/aiService';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ subjectId: string }> }
) {
  try {
    const { subjectId } = await params;
    
    // 获取学生信息
    let student = await studentManager.getStudentByEmail('demo@example.com');
    if (!student) {
      return NextResponse.json(
        { error: '学生不存在' },
        { status: 404 }
      );
    }

    // 获取学生的薄弱知识点
    const weakKnowledgePoints = await knowledgePointManager.getStudentWeakKnowledgePoints(
      student.id,
      { subject: subjectId, limit: 5 }
    );

    // 生成练习题
    let questions;
    
    if (weakKnowledgePoints.length > 0) {
      // 基于薄弱知识点生成题目
      const knowledgePointNames = weakKnowledgePoints.map((kp: any) => kp.knowledgePoint);
      questions = await questionManager.getQuestionsByKnowledgePoints(
        knowledgePointNames,
        { subject: subjectId, limit: 10 }
      );
    } else {
      // 获取随机题目
      questions = await questionManager.getRandomQuestions(subjectId, 10);
    }

    // 如果题目不足，使用AI生成
    if (questions.length < 10) {
      const aiGeneratedQuestions = await aiHomeworkGrader.generatePracticeQuestions(
        subjectId,
        student.grade,
        weakKnowledgePoints.map((kp: any) => kp.knowledgePoint)
      );
      
      // 这里可以将AI生成的题目保存到数据库
      // 为简化示例，直接使用AI生成的题目
    }

    return NextResponse.json({
      success: true,
      subject: subjectId,
      questions: questions.slice(0, 10).map(q => ({
        id: q.id,
        question: q.content,
        options: q.options || [],
        correctAnswer: q.correctAnswer,
        knowledgePoints: q.knowledgePoints || [],
        difficulty: q.difficulty
      }))
    });

  } catch (error) {
    console.error('获取练习题失败:', error);
    return NextResponse.json(
      { error: '获取练习题失败' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ subjectId: string }> }
) {
  try {
    const { subjectId } = await params;
    const body = await request.json();
    const { userAnswers, questionIds, duration } = body;

    if (!userAnswers || !questionIds) {
      return NextResponse.json(
        { error: '缺少必要参数' },
        { status: 400 }
      );
    }

    // 获取学生信息
    let student = await studentManager.getStudentByEmail('demo@example.com');
    if (!student) {
      return NextResponse.json(
        { error: '学生不存在' },
        { status: 404 }
      );
    }

    // 获取题目信息
    const questions = await questionManager.getQuestionsByIds(questionIds);
    
    // 计算得分
    let correctCount = 0;
    const totalQuestions = questions.length;
    const questionResults = [];

    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];
      const userAnswer = userAnswers[i];
      const isCorrect = userAnswer === question.correctAnswer;
      
      if (isCorrect) {
        correctCount++;
      }

      questionResults.push({
        questionId: question.id,
        userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        knowledgePoints: question.knowledgePoints || []
      });

      // 更新知识点掌握情况
      const knowledgePoints = Array.isArray(question.knowledgePoints) ? question.knowledgePoints : [];
      if (knowledgePoints.length > 0) {
        for (const knowledgePoint of knowledgePoints) {
          await knowledgePointManager.updateKnowledgePointStats(
            knowledgePoint,
            {
              correctCount: isCorrect ? 1 : 0,
              incorrectCount: isCorrect ? 0 : 1,
              lastPracticed: new Date()
            }
          );
        }
      }
    }

    const score = Math.round((correctCount / totalQuestions) * 100);
    const accuracy = score;

    // 创建练习记录
    const practiceSession = await practiceManager.createPracticeSession({
      studentId: student.id,
      subject: subjectId,
      questionIds,
      userAnswers,
      correctCount,
      totalQuestions,
      score,
      accuracy,
      duration
    });

    // 生成学习建议
    const weakKnowledgePoints = questionResults
      .filter(result => !result.isCorrect)
      .flatMap(result => result.knowledgePoints)
      .filter(kp => typeof kp === 'string') as string[];

    const uniqueWeakKnowledgePoints = [...new Set(weakKnowledgePoints)];

    return NextResponse.json({
      success: true,
      sessionId: practiceSession.id,
      score,
      correctCount,
      totalQuestions,
      accuracy,
      weakKnowledgePoints: uniqueWeakKnowledgePoints,
      suggestions: generateSuggestions(score, uniqueWeakKnowledgePoints)
    });

  } catch (error) {
    console.error('提交练习结果失败:', error);
    return NextResponse.json(
      { error: '提交练习结果失败' },
      { status: 500 }
    );
  }
}

function generateSuggestions(score: number, weakKnowledgePoints: string[]): string[] {
  const suggestions = [];
  
  if (score >= 90) {
    suggestions.push('表现优秀！继续保持');
  } else if (score >= 80) {
    suggestions.push('成绩良好，还有提升空间');
  } else if (score >= 60) {
    suggestions.push('需要加强基础知识的巩固');
  } else {
    suggestions.push('建议重点复习基础概念');
  }

  if (weakKnowledgePoints.length > 0) {
    suggestions.push(`重点关注：${weakKnowledgePoints.slice(0, 3).join('、')}`);
  }

  suggestions.push('多做针对性练习，提高熟练度');

  return suggestions;
}