import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/storage/database/db';
import { homeworkSubmissions, practiceSessions, knowledgePointMastery } from '@/storage/database/shared/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const db = await getDb();
    
    // 清理现有数据
    await db.delete(homeworkSubmissions).where(eq(homeworkSubmissions.studentId, 'mock-student-id'));
    await db.delete(practiceSessions).where(eq(practiceSessions.studentId, 'mock-student-id'));
    await db.delete(knowledgePointMastery).where(eq(knowledgePointMastery.studentId, 'mock-student-id'));

    // 生成简单作业数据
    const simpleHomeworkData = [
      {
        id: 'hw-1',
        studentId: 'mock-student-id',
        fileName: '数学作业1.jpg',
        fileUrl: '/uploads/math1.jpg',
        fileType: 'image/jpeg',
        fileSize: 1024000,
        grade: '高二',
        subject: '数学',
        status: 'completed',
        totalScore: 85,
        maxScore: 100,
        accuracy: 85,
        gradingResult: { totalQuestions: 10, correctAnswers: 9 },
        submittedAt: new Date('2024-12-01'),
        gradedAt: new Date('2024-12-01'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'hw-2',
        studentId: 'mock-student-id',
        fileName: '语文作业1.jpg',
        fileUrl: '/uploads/chinese1.jpg',
        fileType: 'image/jpeg',
        fileSize: 800000,
        grade: '高二',
        subject: '语文',
        status: 'completed',
        totalScore: 75,
        maxScore: 100,
        accuracy: 75,
        gradingResult: { totalQuestions: 8, correctAnswers: 6 },
        submittedAt: new Date('2024-12-05'),
        gradedAt: new Date('2024-12-05'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'hw-3',
        studentId: 'mock-student-id',
        fileName: '英语作业1.jpg',
        fileUrl: '/uploads/english1.jpg',
        fileType: 'image/jpeg',
        fileSize: 900000,
        grade: '高二',
        subject: '英语',
        status: 'completed',
        totalScore: 90,
        maxScore: 100,
        accuracy: 90,
        gradingResult: { totalQuestions: 12, correctAnswers: 11 },
        submittedAt: new Date('2024-12-10'),
        gradedAt: new Date('2024-12-10'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'hw-4',
        studentId: 'mock-student-id',
        fileName: '物理作业1.jpg',
        fileUrl: '/uploads/physics1.jpg',
        fileType: 'image/jpeg',
        fileSize: 1100000,
        grade: '高二',
        subject: '物理',
        status: 'completed',
        totalScore: 70,
        maxScore: 100,
        accuracy: 70,
        gradingResult: { totalQuestions: 9, correctAnswers: 6 },
        submittedAt: new Date('2024-12-15'),
        gradedAt: new Date('2024-12-15'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'hw-5',
        studentId: 'mock-student-id',
        fileName: '化学作业1.jpg',
        fileUrl: '/uploads/chemistry1.jpg',
        fileType: 'image/jpeg',
        fileSize: 950000,
        grade: '高二',
        subject: '化学',
        status: 'completed',
        totalScore: 80,
        maxScore: 100,
        accuracy: 80,
        gradingResult: { totalQuestions: 11, correctAnswers: 9 },
        submittedAt: new Date('2024-12-20'),
        gradedAt: new Date('2024-12-20'),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    // 生成简单练习数据
    const simplePracticeData = [
      {
        id: 'practice-1',
        studentId: 'mock-student-id',
        subject: '数学',
        questionIds: ['q1', 'q2', 'q3', 'q4', 'q5'],
        userAnswers: ['A', 'B', 'C', 'A', 'B'],
        correctCount: 4,
        totalQuestions: 5,
        score: 80,
        accuracy: 80,
        duration: 600, // 10分钟
        startTime: new Date('2024-12-02'),
        endTime: new Date('2024-12-02'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'practice-2',
        studentId: 'mock-student-id',
        subject: '语文',
        questionIds: ['q1', 'q2', 'q3'],
        userAnswers: ['A', 'B', 'C'],
        correctCount: 2,
        totalQuestions: 3,
        score: 67,
        accuracy: 67,
        duration: 480,
        startTime: new Date('2024-12-06'),
        endTime: new Date('2024-12-06'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'practice-3',
        studentId: 'mock-student-id',
        subject: '英语',
        questionIds: ['q1', 'q2', 'q3', 'q4'],
        userAnswers: ['A', 'B', 'C', 'A'],
        correctCount: 4,
        totalQuestions: 4,
        score: 100,
        accuracy: 100,
        duration: 720,
        startTime: new Date('2024-12-11'),
        endTime: new Date('2024-12-11'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'practice-4',
        studentId: 'mock-student-id',
        subject: '物理',
        questionIds: ['q1', 'q2', 'q3', 'q4', 'q5'],
        userAnswers: ['A', 'B', 'C', 'B', 'A'],
        correctCount: 3,
        totalQuestions: 5,
        score: 60,
        accuracy: 60,
        duration: 900,
        startTime: new Date('2024-12-16'),
        endTime: new Date('2024-12-16'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'practice-5',
        studentId: 'mock-student-id',
        subject: '化学',
        questionIds: ['q1', 'q2', 'q3', 'q4'],
        userAnswers: ['A', 'B', 'C', 'A'],
        correctCount: 3,
        totalQuestions: 4,
        score: 75,
        accuracy: 75,
        duration: 600,
        startTime: new Date('2024-12-21'),
        endTime: new Date('2024-12-21'),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    // 生成知识点掌握数据
    const simpleMasteryData = [
      {
        id: 'mastery-1',
        studentId: 'mock-student-id',
        knowledgePoint: '函数与导数',
        subject: '数学',
        grade: '高二',
        totalQuestions: 15,
        correctQuestions: 12,
        accuracy: 80,
        lastPracticedAt: new Date('2024-12-15'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'mastery-2',
        studentId: 'mock-student-id',
        knowledgePoint: '文言文阅读',
        subject: '语文',
        grade: '高二',
        totalQuestions: 10,
        correctQuestions: 6,
        accuracy: 60,
        lastPracticedAt: new Date('2024-12-20'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'mastery-3',
        studentId: 'mock-student-id',
        knowledgePoint: '语法',
        subject: '英语',
        grade: '高二',
        totalQuestions: 12,
        correctQuestions: 11,
        accuracy: 92,
        lastPracticedAt: new Date('2024-12-21'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'mastery-4',
        studentId: 'mock-student-id',
        knowledgePoint: '力学',
        subject: '物理',
        grade: '高二',
        totalQuestions: 8,
        correctQuestions: 5,
        accuracy: 63,
        lastPracticedAt: new Date('2024-12-16'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'mastery-5',
        studentId: 'mock-student-id',
        knowledgePoint: '无机化学',
        subject: '化学',
        grade: '高二',
        totalQuestions: 10,
        correctQuestions: 8,
        accuracy: 80,
        lastPracticedAt: new Date('2024-12-21'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'mastery-6',
        studentId: 'mock-student-id',
        knowledgePoint: '三角函数',
        subject: '数学',
        grade: '高二',
        totalQuestions: 10,
        correctQuestions: 7,
        accuracy: 70,
        lastPracticedAt: new Date('2024-12-10'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'mastery-7',
        studentId: 'mock-student-id',
        knowledgePoint: '电磁学',
        subject: '物理',
        grade: '高二',
        totalQuestions: 12,
        correctQuestions: 6,
        accuracy: 50,
        lastPracticedAt: new Date('2024-12-18'),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    // 插入数据
    for (const data of simpleHomeworkData) {
      try {
        await db.insert(homeworkSubmissions).values(data);
      } catch (error) {
        console.error('插入作业数据失败:', error);
      }
    }
    
    for (const data of simplePracticeData) {
      try {
        await db.insert(practiceSessions).values(data);
      } catch (error) {
        console.error('插入练习数据失败:', error);
      }
    }
    
    for (const data of simpleMasteryData) {
      try {
        await db.insert(knowledgePointMastery).values(data);
      } catch (error) {
        console.error('插入掌握数据失败:', error);
      }
    }

    return NextResponse.json({
      success: true,
      message: '简单测试数据生成成功',
      data: {
        homeworkRecords: simpleHomeworkData.length,
        practiceRecords: simplePracticeData.length,
        masteryRecords: simpleMasteryData.length,
        period: '2024-12'
      }
    });

  } catch (error) {
    console.error('生成简单测试数据失败:', error);
    return NextResponse.json(
      { error: '生成简单测试数据失败', message: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}