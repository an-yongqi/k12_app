import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/storage/database/db';
import { homeworkSubmissions } from '@/storage/database/shared/schema';

export async function GET(request: NextRequest) {
  try {
    const db = await getDb();
    const submissions = await db.select().from(homeworkSubmissions);
    
    return NextResponse.json({
      success: true,
      data: submissions,
      count: submissions.length
    });
  } catch (error) {
    console.error('Direct DB query failed:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Database query failed',
        details: error instanceof Error ? error.message : '未知错误'
      },
      { status: 500 }
    );
  }
}