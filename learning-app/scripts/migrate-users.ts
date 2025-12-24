import { getDb } from '../src/storage/database/db';
import { users, students } from '../src/storage/database/shared/schema';
import { userManager } from '../src/storage/database/userManager';

async function migrateDatabase() {
  try {
    console.log('开始数据库迁移...');

    // 获取数据库连接
    const db = await getDb();

    // 检查users表是否存在，如果不存在则创建
    const userTableExists = await db.execute(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'users'
      );
    `);

    if (!userTableExists.rows[0]?.exists) {
      console.log('创建用户表...');
      await db.execute(`
        CREATE TABLE users (
          id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
          username VARCHAR(64) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          name VARCHAR(128) NOT NULL,
          grade VARCHAR(64) NOT NULL,
          email VARCHAR(255) UNIQUE,
          phone VARCHAR(20),
          avatar TEXT,
          is_active BOOLEAN DEFAULT true NOT NULL,
          last_login_at TIMESTAMP WITH TIME ZONE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
          updated_at TIMESTAMP WITH TIME ZONE
        );
      `);

      // 创建用户表索引
      await db.execute(`
        CREATE INDEX users_username_idx ON users(username);
      `);

      await db.execute(`
        CREATE INDEX users_email_idx ON users(email);
      `);

      console.log('用户表创建完成');
    } else {
      console.log('用户表已存在');
    }

    // 检查students表是否有user_id字段
    const columnExists = await db.execute(`
      SELECT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_name = 'students' 
        AND column_name = 'user_id'
      );
    `);

    if (!columnExists.rows[0]?.exists) {
      console.log('添加students表的user_id字段...');
      await db.execute(`
        ALTER TABLE students 
        ADD COLUMN user_id VARCHAR(36) UNIQUE REFERENCES users(id) ON DELETE CASCADE;
      `);

      // 创建学生表userId索引
      await db.execute(`
        CREATE INDEX students_user_id_idx ON students(user_id);
      `);

      console.log('students表更新完成');
    } else {
      console.log('students表的user_id字段已存在');
    }

    console.log('数据库表结构更新完成');

    // 初始化虚拟用户数据
    console.log('初始化虚拟用户数据...');
    await userManager.initVirtualUsers();
    console.log('虚拟用户数据初始化完成');

    console.log('数据库迁移成功完成！');
  } catch (error) {
    console.error('数据库迁移失败:', error);
    process.exit(1);
  }
}

// 运行迁移
migrateDatabase().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error('迁移过程中发生错误:', error);
  process.exit(1);
});