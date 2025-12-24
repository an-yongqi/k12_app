import { NextRequest, NextResponse } from 'next/server';
import { userManager } from '@/storage/database/userManager';
import { z } from 'zod';

// 注册验证schema
const registerSchema = z.object({
  username: z.string().min(3, '用户名至少3个字符').max(64, '用户名不能超过64个字符'),
  password: z.string().min(6, '密码至少6个字符').max(100, '密码不能超过100个字符'),
  name: z.string().min(1, '姓名不能为空').max(128, '姓名不能超过128个字符'),
  grade: z.string().min(1, '年级不能为空').max(64, '年级不能超过64个字符'),
  email: z.string().email('邮箱格式不正确').optional().or(z.literal('')),
  phone: z.string().regex(/^1[3-9]\d{9}$/, '手机号格式不正确').optional().or(z.literal('')),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // 验证请求数据
    const validation = registerSchema.safeParse(body);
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

    const { username, password, name, grade, email, phone } = validation.data;

    // 创建用户
    const user = await userManager.createUser({
      username,
      password,
      name,
      grade,
      email: email || undefined,
      phone: phone || undefined,
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: '注册失败，请重试' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '注册成功',
      data: {
        id: user.id,
        username: user.username,
        name: user.name,
        grade: user.grade,
        email: user.email,
        phone: user.phone,
      }
    });

  } catch (error) {
    console.error('注册接口错误:', error);
    
    const errorMessage = error instanceof Error ? error.message : '注册失败，请重试';
    
    return NextResponse.json(
      { success: false, message: errorMessage },
      { status: 400 }
    );
  }
}