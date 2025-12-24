import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/storage/database/db';
import { homeworkSubmissions, practiceSessions, knowledgePointMastery } from '@/storage/database/shared/schema';
import { eq, and, gte, lte } from 'drizzle-orm';

// 生成丰富的历史数据
const generateDemoData = () => {
  const currentDate = new Date();
  const data = {
    // 过去6个月的作业提交数据
    homeworkSubmissions: [] as any[],
    // 过去6个月的练习会话数据
    practiceSessions: [] as any[],
    // 知识点掌握数据
    knowledgeMastery: [] as any[]
  };

  const subjects = ['语文', '数学', '英语', '物理', '化学', '生物'];
  const grades = ['高一', '高二', '高三'];
  
  // 生成过去6个月的作业数据
  for (let monthOffset = 5; monthOffset >= 0; monthOffset--) {
    const targetDate = new Date(currentDate);
    targetDate.setMonth(targetDate.getMonth() - monthOffset);
    const monthStart = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
    const monthEnd = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0);
    
    // 每月生成15-25个作业
    const monthlyHomeworkCount = Math.floor(Math.random() * 10) + 15;
    
    for (let i = 0; i < monthlyHomeworkCount; i++) {
      const submitDate = new Date(monthStart.getTime() + Math.random() * (monthEnd.getTime() - monthStart.getTime()));
      const subject = subjects[Math.floor(Math.random() * subjects.length)];
      const grade = grades[Math.floor(Math.random() * grades.length)];
      
      // 根据学科生成不同的分数分布
      let score = 0;
      let accuracy = 0;
      switch (subject) {
        case '数学':
          score = Math.floor(Math.random() * 20) + 80; // 80-100
          accuracy = Math.floor(Math.random() * 15) + 85; // 85-100
          break;
        case '语文':
          score = Math.floor(Math.random() * 25) + 75; // 75-100
          accuracy = Math.floor(Math.random() * 20) + 75; // 75-95
          break;
        case '英语':
          score = Math.floor(Math.random() * 30) + 70; // 70-100
          accuracy = Math.floor(Math.random() * 25) + 70; // 70-95
          break;
        case '物理':
          score = Math.floor(Math.random() * 25) + 75; // 75-100
          accuracy = Math.floor(Math.random() * 20) + 75; // 75-95
          break;
        case '化学':
          score = Math.floor(Math.random() * 20) + 78; // 78-98
          accuracy = Math.floor(Math.random() * 18) + 77; // 77-95
          break;
        case '生物':
          score = Math.floor(Math.random() * 22) + 76; // 76-98
          accuracy = Math.floor(Math.random() * 22) + 73; // 73-95
          break;
        default:
          score = Math.floor(Math.random() * 30) + 70;
          accuracy = Math.floor(Math.random() * 25) + 70;
      }

      data.homeworkSubmissions.push({
        id: `hw-${monthOffset}-${i}`,
        studentId: 'mock-student-id',
        fileName: `${subject}作业_${submitDate.getMonth() + 1}月${submitDate.getDate()}日.jpg`,
        fileUrl: `/uploads/${subject}_${submitDate.getTime()}.jpg`,
        fileType: 'image/jpeg',
        fileSize: Math.floor(Math.random() * 2000000) + 500000, // 0.5-2.5MB
        grade,
        subject,
        status: 'completed',
        totalScore: score,
        maxScore: 100,
        accuracy,
        gradingResult: {
          totalQuestions: Math.floor(Math.random() * 10) + 5,
          correctAnswers: Math.floor((accuracy / 100) * 10),
          detailedFeedback: `${subject}作业完成情况良好，${score >= 90 ? '优秀' : score >= 80 ? '良好' : '需要继续努力'}`
        },
        submittedAt: submitDate,
        gradedAt: new Date(submitDate.getTime() + Math.random() * 3600000), // 1小时内批改完成
        createdAt: submitDate,
        updatedAt: new Date()
      });
    }
  }

  // 生成过去6个月的练习数据
  for (let monthOffset = 5; monthOffset >= 0; monthOffset--) {
    const targetDate = new Date(currentDate);
    targetDate.setMonth(targetDate.getMonth() - monthOffset);
    const monthStart = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
    const monthEnd = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0);
    
    // 每月生成30-50次练习
    const monthlyPracticeCount = Math.floor(Math.random() * 20) + 30;
    
    for (let i = 0; i < monthlyPracticeCount; i++) {
      const practiceDate = new Date(monthStart.getTime() + Math.random() * (monthEnd.getTime() - monthStart.getTime()));
      const subject = subjects[Math.floor(Math.random() * subjects.length)];
      
      const totalQuestions = Math.floor(Math.random() * 15) + 5;
      let accuracy = 0;
      switch (subject) {
        case '数学':
          accuracy = Math.floor(Math.random() * 20) + 80;
          break;
        case '语文':
          accuracy = Math.floor(Math.random() * 25) + 70;
          break;
        case '英语':
          accuracy = Math.floor(Math.random() * 30) + 65;
          break;
        case '物理':
          accuracy = Math.floor(Math.random() * 25) + 70;
          break;
        case '化学':
          accuracy = Math.floor(Math.random() * 22) + 73;
          break;
        case '生物':
          accuracy = Math.floor(Math.random() * 20) + 75;
          break;
      }
      
      const correctCount = Math.floor((accuracy / 100) * totalQuestions);
      const duration = Math.floor(Math.random() * 1800) + 300; // 5-35分钟

      data.practiceSessions.push({
        id: `practice-${monthOffset}-${i}`,
        studentId: 'mock-student-id',
        subject,
        questionIds: Array.from({ length: totalQuestions }, (_, idx) => `q${idx + 1}`),
        userAnswers: Array.from({ length: totalQuestions }, (_, idx) => 
          Math.random() < (accuracy / 100) ? 'A' : 'B'
        ),
        correctCount,
        totalQuestions,
        score: Math.floor((correctCount / totalQuestions) * 100),
        accuracy,
        duration,
        startTime: practiceDate,
        endTime: new Date(practiceDate.getTime() + duration * 1000),
        createdAt: practiceDate,
        updatedAt: new Date()
      });
    }
  }

  // 生成知识点掌握数据
  const knowledgePoints = {
    '语文': ['文言文阅读', '现代文阅读', '作文写作', '古诗词鉴赏', '语言基础知识'],
    '数学': ['函数与导数', '三角函数', '数列', '立体几何', '概率统计'],
    '英语': ['语法', '阅读理解', '写作', '听力', '词汇'],
    '物理': ['力学', '电磁学', '热学', '光学', '原子物理'],
    '化学': ['无机化学', '有机化学', '物理化学', '分析化学', '化学实验'],
    '生物': ['细胞生物学', '遗传学', '生态学', '分子生物学', '进化论']
  };

  Object.entries(knowledgePoints).forEach(([subject, points]) => {
    points.forEach((point, index) => {
      const totalQuestions = Math.floor(Math.random() * 30) + 10;
      let accuracy = 0;
      if (index === 0) { // 第一个知识点通常掌握较好
        accuracy = Math.floor(Math.random() * 15) + 85;
      } else if (index === points.length - 1) { // 最后一个知识点可能较弱
        accuracy = Math.floor(Math.random() * 25) + 60;
      } else {
        accuracy = Math.floor(Math.random() * 30) + 70;
      }
      
      const correctQuestions = Math.floor((accuracy / 100) * totalQuestions);
      const lastPracticed = new Date(
        currentDate.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000
      );

      data.knowledgeMastery.push({
        id: `mastery-${subject}-${index}`,
        studentId: 'mock-student-id',
        knowledgePoint: point,
        subject,
        grade: grades[Math.floor(Math.random() * grades.length)],
        totalQuestions,
        correctQuestions,
        accuracy,
        lastPracticedAt: lastPracticed,
        createdAt: lastPracticed,
        updatedAt: new Date()
      });
    });
  });

  return data;
};

export async function POST(request: NextRequest) {
  try {
    const db = await getDb();
    
    // 清理现有数据
    await db.delete(homeworkSubmissions).where(eq(homeworkSubmissions.studentId, 'mock-student-id'));
    await db.delete(practiceSessions).where(eq(practiceSessions.studentId, 'mock-student-id'));
    await db.delete(knowledgePointMastery).where(eq(knowledgePointMastery.studentId, 'mock-student-id'));

    // 生成演示数据
    const demoData = generateDemoData();

    // 分批插入作业数据
    for (let i = 0; i < demoData.homeworkSubmissions.length; i += 10) {
      const batch = demoData.homeworkSubmissions.slice(i, i + 10);
      for (const data of batch) {
        try {
          await db.insert(homeworkSubmissions).values(data);
        } catch (error) {
          console.error('插入作业数据失败:', error);
        }
      }
    }

    // 分批插入练习数据
    for (let i = 0; i < demoData.practiceSessions.length; i += 10) {
      const batch = demoData.practiceSessions.slice(i, i + 10);
      for (const data of batch) {
        try {
          await db.insert(practiceSessions).values(data);
        } catch (error) {
          console.error('插入练习数据失败:', error);
        }
      }
    }

    // 插入知识点掌握数据
    for (const data of demoData.knowledgeMastery) {
      try {
        await db.insert(knowledgePointMastery).values(data);
      } catch (error) {
        console.error('插入知识点数据失败:', error);
      }
    }

    return NextResponse.json({
      success: true,
      message: '演示数据生成成功',
      data: {
        homeworkRecords: demoData.homeworkSubmissions.length,
        practiceRecords: demoData.practiceSessions.length,
        masteryRecords: demoData.knowledgeMastery.length,
        subjects: ['语文', '数学', '英语', '物理', '化学', '生物'],
        dataRange: '过去6个月'
      }
    });

  } catch (error) {
    console.error('生成演示数据失败:', error);
    return NextResponse.json(
      { 
        error: '生成演示数据失败', 
        message: error instanceof Error ? error.message : '未知错误' 
      },
      { status: 500 }
    );
  }
}