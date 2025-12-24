import { eq, and, SQL, like, sql, desc, inArray } from "drizzle-orm";
import { getDb } from "./db";
import { 
  learningReports, 
  insertLearningReportSchema,
  type LearningReport, 
  type InsertLearningReport, 
  type UpdateLearningReport 
} from "./shared/schema";

export class ReportManager {
  async createLearningReport(data: InsertLearningReport): Promise<LearningReport> {
    const db = await getDb();
    const validated = insertLearningReportSchema.parse(data);
    const [report] = await db.insert(learningReports).values(validated).returning();
    return report;
  }

  async getLearningReportById(id: string): Promise<LearningReport | null> {
    const db = await getDb();
    const [report] = await db.select().from(learningReports).where(eq(learningReports.id, id));
    return report || null;
  }

  async getStudentLearningReports(studentId: string, options: {
    reportType?: string;
    period?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<LearningReport[]> {
    const { reportType, period, limit = 50, offset = 0 } = options;
    const db = await getDb();

    const conditions: SQL[] = [eq(learningReports.studentId, studentId)];
    
    if (reportType) {
      conditions.push(eq(learningReports.reportType, reportType));
    }
    if (period) {
      conditions.push(eq(learningReports.period, period));
    }

    return db
      .select()
      .from(learningReports)
      .where(and(...conditions))
      .orderBy(desc(learningReports.generatedAt))
      .limit(limit)
      .offset(offset);
  }

  async getLatestMonthlyReport(studentId: string, period?: string): Promise<LearningReport | null> {
    const db = await getDb();
    
    const conditions: SQL[] = [
      eq(learningReports.studentId, studentId),
      eq(learningReports.reportType, 'monthly')
    ];
    
    if (period) {
      conditions.push(eq(learningReports.period, period));
    }

    const [report] = await db
      .select()
      .from(learningReports)
      .where(and(...conditions))
      .orderBy(desc(learningReports.generatedAt))
      .limit(1);

    return report || null;
  }

  async getLatestYearlyReport(studentId: string, period?: string): Promise<LearningReport | null> {
    const db = await getDb();
    
    const conditions: SQL[] = [
      eq(learningReports.studentId, studentId),
      eq(learningReports.reportType, 'yearly')
    ];
    
    if (period) {
      conditions.push(eq(learningReports.period, period));
    }

    const [report] = await db
      .select()
      .from(learningReports)
      .where(and(...conditions))
      .orderBy(desc(learningReports.generatedAt))
      .limit(1);

    return report || null;
  }

  async updateLearningReport(id: string, data: UpdateLearningReport): Promise<LearningReport | null> {
    const db = await getDb();
    const [report] = await db
      .update(learningReports)
      .set(data)
      .where(eq(learningReports.id, id))
      .returning();
    return report || null;
  }

  async deleteLearningReport(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(learningReports).where(eq(learningReports.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async generateMonthlyReport(studentId: string, period: string): Promise<LearningReport> {
    const db = await getDb();
    
    // 这里应该从其他表聚合数据生成报告
    // 为简化，这里创建一个基本的报告结构
    
    const reportData = {
      studentId,
      reportType: 'monthly' as const,
      period,
      subjectScores: {
        '数学': { score: 85, accuracy: 85, totalQuestions: 45 },
        '语文': { score: 78, accuracy: 78, totalQuestions: 38 },
        '英语': { score: 82, accuracy: 82, totalQuestions: 42 }
      },
      totalQuestions: 125,
      averageAccuracy: 82,
      weakKnowledgePoints: ['三角函数', '文言文理解'],
      strongKnowledgePoints: ['基础运算', '英语词汇'],
      studyTime: 1350, // 分钟
      reportData: {
        dailyStats: [
          { date: '2024-06-01', questions: 5, accuracy: 80 },
          { date: '2024-06-02', questions: 8, accuracy: 85 },
          // ... 更多每日数据
        ],
        weeklyProgress: [
          { week: '第1周', accuracy: 75, questions: 25 },
          { week: '第2周', accuracy: 82, questions: 32 },
          // ... 更多每周数据
        ]
      }
    };

    const [report] = await db
      .insert(learningReports)
      .values(reportData)
      .returning();

    return report;
  }

  async generateYearlyReport(studentId: string, period: string): Promise<LearningReport> {
    const db = await getDb();
    
    // 这里应该从其他表聚合数据生成年度报告
    const reportData = {
      studentId,
      reportType: 'yearly' as const,
      period,
      subjectScores: {
        '数学': { score: 88, accuracy: 88, totalQuestions: 540 },
        '语文': { score: 82, accuracy: 82, totalQuestions: 456 },
        '英语': { score: 86, accuracy: 86, totalQuestions: 504 },
        '物理': { score: 79, accuracy: 79, totalQuestions: 312 },
        '化学': { score: 83, accuracy: 83, totalQuestions: 288 }
      },
      totalQuestions: 2100,
      averageAccuracy: 84,
      weakKnowledgePoints: ['电磁学', '有机化学'],
      strongKnowledgePoints: ['代数运算', '英语语法'],
      studyTime: 16200, // 分钟
      reportData: {
        monthlyTrend: [
          { month: '1月', accuracy: 75, questions: 150 },
          { month: '2月', accuracy: 78, questions: 175 },
          { month: '3月', accuracy: 82, questions: 180 },
          { month: '4月', accuracy: 85, questions: 190 },
          { month: '5月', accuracy: 86, questions: 195 },
          { month: '6月', accuracy: 88, questions: 200 }
        ],
        subjectImprovement: {
          '数学': { startAccuracy: 70, currentAccuracy: 88, improvement: 18 },
          '语文': { startAccuracy: 75, currentAccuracy: 82, improvement: 7 },
          '英语': { startAccuracy: 78, currentAccuracy: 86, improvement: 8 }
        }
      }
    };

    const [report] = await db
      .insert(learningReports)
      .values(reportData)
      .returning();

    return report;
  }

  async getReportStats(studentId: string): Promise<{
    totalReports: number;
    monthlyReports: number;
    yearlyReports: number;
    lastGeneratedAt?: Date;
  }> {
    const db = await getDb();

    const reports = await db
      .select({ 
        reportType: learningReports.reportType,
        generatedAt: learningReports.generatedAt
      })
      .from(learningReports)
      .where(eq(learningReports.studentId, studentId));

    const stats = {
      totalReports: reports.length,
      monthlyReports: 0,
      yearlyReports: 0,
      lastGeneratedAt: undefined as Date | undefined
    };

    reports.forEach(report => {
      if (report.reportType === 'monthly') {
        stats.monthlyReports++;
      } else if (report.reportType === 'yearly') {
        stats.yearlyReports++;
      }
      
      if (!stats.lastGeneratedAt || report.generatedAt > stats.lastGeneratedAt) {
        stats.lastGeneratedAt = report.generatedAt;
      }
    });

    return stats;
  }
}

export const reportManager = new ReportManager();