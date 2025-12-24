import { NextRequest, NextResponse } from 'next/server';
import { userManager } from '@/storage/database/userManager';

export async function GET(request: NextRequest) {
  try {
    // 从请求头或查询参数中获取用户ID
    // 这里简化处理，实际应该从JWT或Session中获取
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { success: false, message: '缺少用户ID' },
        { status: 400 }
      );
    }

    // 获取用户信息
    const user = await userManager.getUserById(userId);

    if (!user) {
      return NextResponse.json(
        { success: false, message: '用户不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '获取用户信息成功',
      data: {
        id: user.id,
        username: user.username,
        name: user.name,
        grade: user.grade,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
      }
    });

  } catch (error) {
    console.error('获取用户信息接口错误:', error);
    
    return NextResponse.json(
      { success: false, message: '获取用户信息失败' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, ...updateData } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, message: '缺少用户ID' },
        { status: 400 }
      );
    }

    // 更新用户信息
    const user = await userManager.updateUser(userId, updateData);

    if (!user) {
      return NextResponse.json(
        { success: false, message: '用户不存在或更新失败' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '更新用户信息成功',
      data: {
        id: user.id,
        username: user.username,
        name: user.name,
        grade: user.grade,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        lastLoginAt: user.lastLoginAt,
      }
    });

  } catch (error) {
    console.error('更新用户信息接口错误:', error);
    
    const errorMessage = error instanceof Error ? error.message : '更新用户信息失败';
    
    return NextResponse.json(
      { success: false, message: errorMessage },
      { status: 400 }
    );
  }
}