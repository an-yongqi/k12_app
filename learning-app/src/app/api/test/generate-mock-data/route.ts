import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/storage/database/db';
import { homeworkSubmissions, practiceSessions, knowledgePointMastery } from '@/storage/database/shared/schema';
import { eq, sql } from 'drizzle-orm';

/**
 * 生成测试数据的API端点
 * 用于创建足够的学习足迹数据来测试学习报告功能
 */
export async function POST(request: NextRequest) {
  try {
    const db = await getDb();
    
    // 清理现有测试数据
    await db.delete(homeworkSubmissions).where(eq(homeworkSubmissions.studentId, 'mock-student-id'));
    await db.delete(practiceSessions).where(eq(practiceSessions.studentId, 'mock-student-id'));
    await db.delete(knowledgePointMastery).where(eq(knowledgePointMastery.studentId, 'mock-student-id'));

    const subjects = ['数学', '语文', '英语', '物理', '化学'];
    const currentPeriod = '2024-12';
    const startDate = new Date('2024-12-01');
    const endDate = new Date('2024-12-31');
    
    // 生成作业提交数据
    const homeworkData = [];
    for (let i = 0; i < 25; i++) { // 生成25条作业记录
      const date = new Date(startDate);
      date.setDate(date.getDate() + Math.floor(Math.random() * 31));
      
      const subject = subjects[Math.floor(Math.random() * subjects.length)];
      const accuracy = Math.floor(Math.random() * 40) + 60; // 60-100的准确率
      const maxScore = Math.floor(Math.random() * 50) + 50; // 50-100分
      const totalScore = Math.floor((accuracy / 100) * maxScore);

      homeworkData.push({
        id: `homework-${i}`,
        studentId: 'mock-student-id',
        fileName: `作业${i + 1}.jpg`,
        fileUrl: `/uploads/homework${i + 1}.jpg`,
        fileType: 'image/jpeg',
        fileSize: 1024 * 1024 * (Math.random() * 2 + 1), // 1-3MB
        grade: '高二',
        subject,
        status: 'completed',
        totalScore,
        maxScore,
        accuracy,
        gradingResult: {
          totalQuestions: Math.floor(Math.random() * 10) + 5,
          correctAnswers: Math.floor((accuracy / 100) * 10),
          detailedFeedback: `作业批改完成，得分${totalScore}/${maxScore}`
        },
        submittedAt: date,
        gradedAt: new Date(date.getTime() + 1000 * 60 * 60), // 1小时后批改完成
        createdAt: date,
        updatedAt: new Date()
      });
    }

    // 生成练习记录数据
    const practiceData = [];
    for (let i = 0; i < 30; i++) { // 生成30条练习记录
      const date = new Date(startDate);
      date.setDate(date.getDate() + Math.floor(Math.random() * 31));
      
      const subject = subjects[Math.floor(Math.random() * subjects.length)];
      const totalQuestions = Math.floor(Math.random() * 15) + 5;
      const correctCount = Math.floor(Math.random() * totalQuestions * 0.7) + Math.floor(totalQuestions * 0.3);
      const accuracy = Math.floor((correctCount / totalQuestions) * 100);
      const duration = totalQuestions * (Math.random() * 120 + 60); // 每题1-3分钟

      practiceData.push({
        id: `practice-${i}`,
        studentId: 'mock-student-id',
        subject,
        questionIds: Array.from({ length: totalQuestions }, (_, idx) => `q${idx}`),
        userAnswers: Array.from({ length: totalQuestions }, () => Math.random() > 0.3 ? 'A' : 'B'),
        correctCount,
        totalQuestions,
        score: accuracy,
        accuracy,
        duration,
        startTime: date,
        endTime: new Date(date.getTime() + duration * 1000),
        createdAt: date,
        updatedAt: new Date()
      });
    }

    // 生成知识点掌握数据
    const knowledgePoints = [
      { subject: '数学', name: '函数与导数' },
      { subject: '数学', name: '三角函数' },
      { subject: '数学', name: '立体几何' },
      { subject: '语文', name: '文言文阅读' },
      { subject: '语文', name: '现代文阅读' },
      { subject: '语文', name: '作文' },
      { subject: '英语', name: '阅读理解' },
      { subject: '英语', name: '完形填空' },
      { subject: '英语', name: '语法' },
      { subject: '物理', name: '力学' },
      { subject: '物理', name: '电磁学' },
      { subject: '化学', name: '有机化学' },
      { subject: '化学', name: '无机化学' },
    ];

    const masteryData = knowledgePoints.map((kp, index) => ({
      id: `mastery-${index}`,
      studentId: 'mock-student-id',
      knowledgePoint: kp.name,
      subject: kp.subject,
      grade: '高二',
      totalQuestions: Math.floor(Math.random() * 20) + 10,
      correctQuestions: Math.floor(Math.random() * 15) + 5,
      accuracy: Math.floor(Math.random() * 40) + 60, // 60-100的准确率
      lastPracticedAt: new Date(startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime())),
      createdAt: new Date(),
      updatedAt: new Date()
    }));

    // 批量插入数据
    for (const data of homeworkData) {
      try {
        await db.insert(homeworkSubmissions).values(data);
      } catch (error) {
        console.error('插入作业数据失败:', error);
      }
    }
    
    for (const data of practiceData) {
      try {
        await db.insert(practiceSessions).values(data);
      } catch (error) {
        console.error('插入练习数据失败:', error);
      }
    }
    
    for (const data of masteryData) {
      try {
        await db.insert(knowledgePointMastery).values(data);
      } catch (error) {
        console.error('插入掌握数据失败:', error);
      }
    }

    return NextResponse.json({
      success: true,
      message: '测试数据生成成功',
      data: {
        homeworkRecords: homeworkData.length,
        practiceRecords: practiceData.length,
        masteryRecords: masteryData.length,
        period: currentPeriod,
        subjects: subjects
      }
    });

  } catch (error) {
    console.error('生成测试数据失败:', error);
    return NextResponse.json(
      { error: '生成测试数据失败', message: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}

// 获取测试数据统计
export async function GET() {
  try {
    const db = await getDb();
    
    const homeworkStats = await db
      .select({
        count: sql`count(*)`.mapWith(Number),
        avgAccuracy: sql`AVG(${homeworkSubmissions.accuracy})`.mapWith(Number),
        subjectCount: sql`COUNT(DISTINCT ${homeworkSubmissions.subject})`.mapWith(Number)
      })
      .from(homeworkSubmissions)
      .where(eq(homeworkSubmissions.studentId, 'mock-student-id'));

    const practiceStats = await db
      .select({
        count: sql`count(*)`.mapWith(Number),
        avgAccuracy: sql`AVG(${practiceSessions.accuracy})`.mapWith(Number),
        totalQuestions: sql`SUM(${practiceSessions.totalQuestions})`.mapWith(Number)
      })
      .from(practiceSessions)
      .where(eq(practiceSessions.studentId, 'mock-student-id'));

    const masteryStats = await db
      .select({
        count: sql`count(*)`.mapWith(Number),
        weakPoints: sql`COUNT(CASE WHEN ${knowledgePointMastery.accuracy} < 70 THEN 1 END)`.mapWith(Number),
        strongPoints: sql`COUNT(CASE WHEN ${knowledgePointMastery.accuracy} >= 85 THEN 1 END)`.mapWith(Number)
      })
      .from(knowledgePointMastery)
      .where(eq(knowledgePointMastery.studentId, 'mock-student-id'));

    return NextResponse.json({
      success: true,
      data: {
        homework: homeworkStats[0] || { count: 0, avgAccuracy: 0, subjectCount: 0 },
        practice: practiceStats[0] || { count: 0, avgAccuracy: 0, totalQuestions: 0 },
        mastery: masteryStats[0] || { count: 0, weakPoints: 0, strongPoints: 0 }
      }
    });

  } catch (error) {
    console.error('获取测试数据统计失败:', error);
    return NextResponse.json(
      { error: '获取统计失败', message: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}