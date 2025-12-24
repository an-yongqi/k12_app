/**
 * 月度报告生成器
 * 这个文件可以用于定时任务服务，每月1号自动生成学习报告
 */

interface CronJobConfig {
  enabled: boolean;
  schedule: string; // cron表达式
  apiKey: string;
  baseUrl: string;
}

class MonthlyReportGenerator {
  private config: CronJobConfig;

  constructor() {
    this.config = {
      enabled: process.env.MONTHLY_REPORT_CRON_ENABLED === 'true',
      schedule: process.env.MONTHLY_REPORT_SCHEDULE || '0 0 1 * *', // 每月1号0点
      apiKey: process.env.SCHEDULE_API_KEY || 'schedule-key-2024',
      baseUrl: process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    };
  }

  /**
   * 手动触发月度报告生成
   */
  async generateMonthlyReports(period?: string): Promise<any> {
    if (!this.config.enabled) {
      console.log('月度报告生成功能未启用');
      return { success: false, message: '功能未启用' };
    }

    try {
      const targetPeriod = period || this.getLastMonthPeriod();
      
      const response = await fetch(`${this.config.baseUrl}/api/schedule/monthly-report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`
        },
        body: JSON.stringify({
          period: targetPeriod
        })
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || '生成报告失败');
      }

      console.log('月度报告生成结果:', result);
      return result;

    } catch (error) {
      console.error('生成月度报告时出错:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误'
      };
    }
  }

  /**
   * 为特定学生生成报告
   */
  async generateStudentReport(studentId: string, period: string): Promise<any> {
    try {
      const response = await fetch(`${this.config.baseUrl}/api/schedule/monthly-report?studentId=${studentId}&period=${period}`, {
        method: 'GET'
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || '生成学生报告失败');
      }

      return result;

    } catch (error) {
      console.error(`为学生 ${studentId} 生成报告时出错:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误'
      };
    }
  }

  /**
   * 获取上个月的期间字符串
   */
  private getLastMonthPeriod(): string {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const year = lastMonth.getFullYear();
    const month = String(lastMonth.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }

  /**
   * 启动定时任务（需要在支持的环境中运行）
   */
  startCronJob(): void {
    if (!this.config.enabled) {
      console.log('月度报告定时任务未启用');
      return;
    }

    console.log(`启动月度报告定时任务，计划: ${this.config.schedule}`);
    
    // 这里需要根据运行环境来实现实际的定时任务逻辑
    // 例如在Node.js环境中可以使用 node-cron 库
    // 在Docker环境中可以使用 crontab
    // 在云平台中可以使用其定时任务服务
    
    console.log('注意：需要在支持的定时任务环境中运行此功能');
  }

  /**
   * 获取配置信息
   */
  getConfig(): CronJobConfig {
    return { ...this.config };
  }
}

// 导出单例实例
export const monthlyReportGenerator = new MonthlyReportGenerator();

// 如果直接运行此文件，执行一次报告生成（用于测试）
if (typeof require !== 'undefined' && require.main === module) {
  monthlyReportGenerator.generateMonthlyReports()
    .then(result => {
      console.log('报告生成完成:', result);
      process.exit(0);
    })
    .catch(error => {
      console.error('报告生成失败:', error);
      process.exit(1);
    });
}