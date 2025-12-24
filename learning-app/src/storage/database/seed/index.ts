import { getDb } from '../db';
import { initializeHomeworkSubmissions } from './homeworkSubmissions';
import { initializeKnowledgePoints } from './knowledgePoints';

async function initializeDatabase() {
  try {
    console.log('开始初始化数据库...');
    
    // 获取数据库连接
    const db = await getDb();
    
    // 初始化知识点数据
    console.log('初始化知识点数据...');
    await initializeKnowledgePoints();
    
    // 初始化作业提交数据
    console.log('初始化作业提交数据...');
    await initializeHomeworkSubmissions();
    
    console.log('数据库初始化完成！');
    
  } catch (error) {
    console.error('数据库初始化失败:', error);
    process.exit(1);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('初始化成功');
      process.exit(0);
    })
    .catch((error) => {
      console.error('初始化失败:', error);
      process.exit(1);
    });
}

export { initializeDatabase };