import { getDb } from './db';
import { users, students, type InsertUser, type UpdateUser, type UserWithoutPassword } from './shared/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export class UserManager {
  // 创建用户
  async createUser(userData: InsertUser): Promise<UserWithoutPassword | null> {
    try {
      const db = await getDb();

      // 检查用户名是否已存在
      const existingUser = await db.select().from(users).where(eq(users.username, userData.username)).limit(1);
      if (existingUser.length > 0) {
        throw new Error('用户名已存在');
      }

      // 检查邮箱是否已存在（如果提供了邮箱）
      if (userData.email) {
        const existingEmail = await db.select().from(users).where(eq(users.email, userData.email)).limit(1);
        if (existingEmail.length > 0) {
          throw new Error('邮箱已被注册');
        }
      }

      // 哈希密码
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // 创建用户
      const [newUser] = await db.insert(users).values({
        ...userData,
        password: hashedPassword,
      }).returning();

      // 同时创建对应的学生记录
      await db.insert(students).values({
        userId: newUser.id,
        name: userData.name,
        grade: userData.grade,
        email: userData.email,
        phone: userData.phone,
      });

      // 返回用户信息（不包含密码）
      const { password, ...userWithoutPassword } = newUser;
      return userWithoutPassword;
    } catch (error) {
      console.error('创建用户失败:', error);
      throw error;
    }
  }

  // 验证用户登录
  async validateUser(username: string, password: string): Promise<UserWithoutPassword | null> {
    try {
      const db = await getDb();

      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.username, username))
        .limit(1);

      if (!user || !user.isActive) {
        return null;
      }

      // 验证密码
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return null;
      }

      // 更新最后登录时间
      await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));

      // 返回用户信息（不包含密码）
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      console.error('验证用户失败:', error);
      return null;
    }
  }

  // 根据ID获取用户信息
  async getUserById(id: string): Promise<UserWithoutPassword | null> {
    try {
      const db = await getDb();

      const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
      if (!user) {
        return null;
      }

      // 返回用户信息（不包含密码）
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      console.error('获取用户信息失败:', error);
      return null;
    }
  }

  // 更新用户信息
  async updateUser(id: string, updateData: UpdateUser): Promise<UserWithoutPassword | null> {
    try {
      const db = await getDb();

      // 如果更新邮箱，检查邮箱是否已被其他用户使用
      if (updateData.email) {
        const existingEmail = await db
          .select()
          .from(users)
          .where(eq(users.email, updateData.email))
          .limit(1);
        if (existingEmail.length > 0 && existingEmail[0]?.id !== id) {
          throw new Error('邮箱已被其他用户使用');
        }
      }

      const [updatedUser] = await db
        .update(users)
        .set({ ...updateData, updatedAt: new Date() })
        .where(eq(users.id, id))
        .returning();

      if (!updatedUser) {
        return null;
      }

      // 返回用户信息（不包含密码）
      const { password, ...userWithoutPassword } = updatedUser;
      return userWithoutPassword;
    } catch (error) {
      console.error('更新用户信息失败:', error);
      throw error;
    }
  }

  // 初始化虚拟用户数据
  async initVirtualUsers(): Promise<void> {
    try {
      const virtualUsers = [
        {
          username: 'student1',
          password: '123456',
          name: '张三',
          grade: '初中三年级',
          email: 'zhangsan@example.com',
          phone: '13800138001',
        },
        {
          username: 'student2',
          password: '123456',
          name: '李四',
          grade: '初中二年级',
          email: 'lisi@example.com',
          phone: '13800138002',
        },
        {
          username: 'student3',
          password: '123456',
          name: '王五',
          grade: '初中一年级',
          email: 'wangwu@example.com',
          phone: '13800138003',
        },
        {
          username: 'student4',
          password: '123456',
          name: '赵六',
          grade: '高中一年级',
          email: 'zhaoliu@example.com',
          phone: '13800138004',
        },
        {
          username: 'student5',
          password: '123456',
          name: '钱七',
          grade: '高中二年级',
          email: 'qianqi@example.com',
          phone: '13800138005',
        },
      ];

      for (const userData of virtualUsers) {
        try {
          await this.createUser(userData);
          console.log(`虚拟用户 ${userData.name} 创建成功`);
        } catch (error) {
          // 如果用户已存在，跳过
          console.log(`虚拟用户 ${userData.name} 已存在或创建失败:`, (error as Error).message);
        }
      }
    } catch (error) {
      console.error('初始化虚拟用户失败:', error);
    }
  }
}

export const userManager = new UserManager();