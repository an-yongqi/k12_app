import { NextRequest, NextResponse } from 'next/server';
import { getDb, schema } from '@/storage/database/index';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const db = await getDb();
    
    // 获取所有学生
    const students = await db.select().from(schema.students);
    
    // 定义知识点数据
    const knowledgePoints = [
      { subject: '数学', points: ['函数基础', '一元二次方程', '立体几何', '概率统计', '数列', '三角函数'] },
      { subject: '语文', points: ['现代文阅读', '文言文阅读', '作文写作', '古诗词鉴赏', '语言基础知识'] },
      { subject: '英语', points: ['词汇运用', '语法知识', '阅读理解', '听力理解', '书面表达'] },
      { subject: '物理', points: ['力学基础', '电磁学', '热学', '光学', '原子物理'] },
      { subject: '化学', points: ['化学方程式', '元素周期律', '有机化学', '化学实验', '化学反应原理'] },
      { subject: '生物', points: ['细胞结构', '遗传学', '生态系统', '人体生理', '生物进化'] }
    ];

    const masteryRecords = [];

    for (const student of students) {
      for (const subject of knowledgePoints) {
        for (const point of subject.points) {
          // 生成随机但合理的学习数据
          const totalQuestions = Math.floor(Math.random() * 20) + 5; // 5-25题
          const accuracy = Math.floor(Math.random() * 40) + 60; // 60-100%
          const correctQuestions = Math.floor(totalQuestions * accuracy / 100);
          
          masteryRecords.push({
            id: crypto.randomUUID(),
            studentId: student.id,
            knowledgePoint: point,
            subject: subject.subject,
            grade: student.grade,
            totalQuestions,
            correctQuestions,
            accuracy,
            lastPracticedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // 30天内随机
            createdAt: new Date(),
            updatedAt: new Date()
          });
        }
      }
    }

    // 批量插入
    if (masteryRecords.length > 0) {
      await db.insert(schema.knowledgePointMastery).values(masteryRecords);
    }

    return NextResponse.json({
      success: true,
      message: `成功生成 ${masteryRecords.length} 条知识点掌握数据`,
      data: {
        studentsCount: students.length,
        recordsCount: masteryRecords.length
      }
    });

  } catch (error) {
    console.error('生成知识点掌握数据失败:', error);
    return NextResponse.json(
      { error: '生成知识点掌握数据失败', message: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const db = await getDb();
    
    // 检查现有数据
    const existingCount = await db.select().from(schema.knowledgePointMastery);
    
    return NextResponse.json({
      success: true,
      data: {
        existingCount: existingCount.length
      }
    });

  } catch (error) {
    console.error('检查知识点掌握数据失败:', error);
    return NextResponse.json(
      { error: '检查知识点掌握数据失败', message: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}