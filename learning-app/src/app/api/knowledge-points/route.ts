import { NextRequest, NextResponse } from 'next/server';

// 获取知识点列表
export async function GET(request: NextRequest) {
  try {
    // 简单的测试响应
    return NextResponse.json({
      success: true,
      data: [
        { id: '1', name: '相交线与平行线', level: 1, subject: '数学', grade: '初中一年级' },
        { id: '2', name: '实数', level: 1, subject: '数学', grade: '初中一年级' },
        { id: '3', name: '一元一次不等式组', level: 1, subject: '数学', grade: '初中一年级' }
      ],
      count: 3
    });
  } catch (error) {
    console.error('获取知识点列表失败:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '获取知识点列表失败',
        details: error instanceof Error ? error.message : '未知错误'
      },
      { status: 500 }
    );
  }
}