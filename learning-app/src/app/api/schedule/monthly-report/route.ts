import { NextRequest, NextResponse } from 'next/server';
import { learningReportService } from '@/services/learningReportService';
import { studentManager } from '@/storage/database/studentManager';

// 每月1号生成所有学生的月度学习报告
export async function POST(request: NextRequest) {
  try {
    // 验证是否为内部调用（简单的API密钥验证）
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.SCHEDULE_API_KEY || 'schedule-key-2024'}`) {
      return NextResponse.json(
        { error: '未授权访问' },
        { status: 401 }
      );
    }

    const { period } = await request.json();
    
    // 如果没有指定期间，使用上个月
    const targetPeriod = period || getLastMonthPeriod();
    
    // 获取所有活跃学生
    const students = await studentManager.getAllStudents({ isActive: true });
    
    if (students.length === 0) {
      return NextResponse.json({
        success: true,
        message: '没有找到活跃学生',
        data: {
          period: targetPeriod,
          processedStudents: 0,
          totalStudents: 0,
          results: []
        }
      });
    }

    const results = [];
    let successCount = 0;
    let errorCount = 0;

    // 为每个学生生成报告
    for (const student of students) {
      try {
        console.log(`正在为学生 ${student.name} (${student.id}) 生成 ${targetPeriod} 的学习报告`);
        
        // 生成报告数据
        const reportData = await learningReportService.generateMonthlyReport(student.id, targetPeriod);
        
        // 保存到数据库
        await learningReportService.saveReportToDatabase(reportData);
        
        results.push({
          studentId: student.id,
          studentName: student.name,
          success: true,
          totalQuestions: reportData.summary.totalQuestions,
          averageAccuracy: reportData.summary.averageAccuracy
        });
        
        successCount++;
        console.log(`✓ 学生 ${student.name} 报告生成成功`);
        
        // 避免API调用过于频繁，添加短暂延迟
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        console.error(`✗ 学生 ${student.name} 报告生成失败:`, error);
        results.push({
          studentId: student.id,
          studentName: student.name,
          success: false,
          error: error instanceof Error ? error.message : '未知错误'
        });
        errorCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `月度报告生成完成，成功 ${successCount} 个，失败 ${errorCount} 个`,
      data: {
        period: targetPeriod,
        processedStudents: students.length,
        successCount,
        errorCount,
        results
      }
    });

  } catch (error) {
    console.error('批量生成月度报告失败:', error);
    return NextResponse.json(
      { error: '批量生成月度报告失败', message: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}

// 获取上个月的期间字符串
function getLastMonthPeriod(): string {
  const now = new Date();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const year = lastMonth.getFullYear();
  const month = String(lastMonth.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

// 手动触发报告生成（用于测试）
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');
    const period = searchParams.get('period');

    if (!studentId || !period) {
      return NextResponse.json(
        { error: '缺少必要参数: studentId 和 period' },
        { status: 400 }
      );
    }

    // 生成报告数据
    const reportData = await learningReportService.generateMonthlyReport(studentId, period);
    
    // 保存到数据库
    await learningReportService.saveReportToDatabase(reportData);

    return NextResponse.json({
      success: true,
      message: '学习报告生成成功',
      data: {
        period,
        studentId,
        totalQuestions: reportData.summary.totalQuestions,
        averageAccuracy: reportData.summary.averageAccuracy,
        subjectsStudied: reportData.summary.subjectsStudied.length
      }
    });

  } catch (error) {
    console.error('手动生成学习报告失败:', error);
    return NextResponse.json(
      { error: '生成学习报告失败', message: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}