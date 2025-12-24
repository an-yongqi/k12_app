import { NextRequest, NextResponse } from 'next/server';
import { userManager } from '@/storage/database/userManager';

export async function POST(request: NextRequest) {
  try {
    // 初始化虚拟用户数据
    await userManager.initVirtualUsers();

    return NextResponse.json({
      success: true,
      message: '虚拟用户数据初始化成功',
    });

  } catch (error) {
    console.error('初始化虚拟用户接口错误:', error);
    
    return NextResponse.json(
      { success: false, message: '初始化虚拟用户失败' },
      { status: 500 }
    );
  }
}