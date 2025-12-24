import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/storage/database/db';
import { knowledgePoints } from '@/storage/database/shared/schema';
import { eq, and, asc } from 'drizzle-orm';

// 获取知识点树形结构
export async function GET(request: NextRequest) {
  try {
    const db = await getDb();
    const { searchParams } = new URL(request.url);
    
    const subject = searchParams.get('subject');
    const grade = searchParams.get('grade');
    
    // 构建查询条件
    let whereConditions = [eq(knowledgePoints.isActive, true)];
    
    if (subject) {
      whereConditions.push(eq(knowledgePoints.subject, subject));
    }
    
    if (grade) {
      whereConditions.push(eq(knowledgePoints.grade, grade));
    }
    
    // 获取所有知识点
    const allPoints = await db
      .select()
      .from(knowledgePoints)
      .where(and(...whereConditions))
      .orderBy(asc(knowledgePoints.sortOrder), asc(knowledgePoints.name));
    
    // 构建树形结构
    const buildTree = (points: any[], parentId: string | null = null): any[] => {
      return points
        .filter(point => point.parentId === parentId)
        .map(point => ({
          ...point,
          children: buildTree(points, point.id)
        }));
    };
    
    const treeStructure = buildTree(allPoints);
    
    // 同时返回平铺的结构和树形结构
    return NextResponse.json({
      success: true,
      data: {
        flat: allPoints,
        tree: treeStructure
      },
      count: allPoints.length
    });
  } catch (error) {
    console.error('获取知识点树形结构失败:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '获取知识点树形结构失败',
        details: error instanceof Error ? error.message : '未知错误'
      },
      { status: 500 }
    );
  }
}