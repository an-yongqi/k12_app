import { NextRequest, NextResponse } from 'next/server';
import { userManager } from '@/storage/database/userManager';
import { z } from 'zod';

// 登录验证schema
const loginSchema = z.object({
  username: z.string().min(1, '用户名不能为空'),
  password: z.string().min(1, '密码不能为空'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // 验证请求数据
    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { 
          success: false, 
          message: '数据验证失败', 
          errors: validation.error.issues 
        },
        { status: 400 }
      );
    }

    const { username, password } = validation.data;

    // 验证用户登录
    const user = await userManager.validateUser(username, password);

    if (!user) {
      return NextResponse.json(
        { success: false, message: '用户名或密码错误' },
        { status: 401 }
      );
    }

    // 这里应该生成JWT或Session，但为了简化，我们直接返回用户信息
    // 在实际生产环境中，应该使用更安全的认证方式
    return NextResponse.json({
      success: true,
      message: '登录成功',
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
    console.error('登录接口错误:', error);
    
    return NextResponse.json(
      { success: false, message: '登录失败，请重试' },
      { status: 500 }
    );
  }
}