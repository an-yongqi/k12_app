import { homeworkManager } from '@/storage/database/homeworkManager';
import { practiceManager } from '@/storage/database/practiceManager';
import { reportManager } from '@/storage/database/reportManager';
import { knowledgePointManager } from '@/storage/database/knowledgePointManager';
// import { knowledgePointMasteryManager } from '@/storage/database/knowledgePointMasteryManager';
import { homeworkSubmissions, practiceSessions } from '@/storage/database/shared/schema';
import { getDb, schema } from '@/storage/database/db';
import { eq, and, sql, desc } from 'drizzle-orm';

// 学科雷达图评分配置
const SUBJECT_WEIGHTS = {
  accuracy: 0.4,      // 正确率权重
  practiceCount: 0.3, // 练习量权重  
  progressSpeed: 0.3  // 进步速度权重
};

export interface SubjectMetrics {
  subject: string;
  accuracy: number;
  practiceCount: number;
  progressSpeed: number;
  radarScore: number;
  totalQuestions: number;
  averageScore: number;
}

export interface TimeSeriesData {
  date: string;
  questionsCount: number;
  accuracy: number;
  knowledgeCoverage: number;
}

export interface WeakKnowledgePoint {
  knowledgePoint: string;
  subject: string;
  accuracy: number;
  totalAttempts: number;
  improvement: number; // 改进潜力
}

export interface StrongKnowledgePoint {
  knowledgePoint: string;
  subject: string;
  accuracy: number;
  totalAttempts: number;
  mastery: number; // 掌握程度
}

export interface LearningReportData {
  period: string;
  studentId: string;
  subjectMetrics: SubjectMetrics[];
  timeSeriesData: TimeSeriesData[];
  weakKnowledgePoints: WeakKnowledgePoint[];
  strongKnowledgePoints: StrongKnowledgePoint[];
  summary: {
    totalQuestions: number;
    averageAccuracy: number;
    studyTime: number;
    subjectsStudied: string[];
    topImprovingSubject: string;
    needsFocusSubject: string;
  };
  monthlyComparison?: {
    currentPeriod: string;
    previousPeriod: string;
    accuracyChange: number;
    questionsChange: number;
    subjectChanges: Record<string, number>;
  };
}

export class LearningReportService {
  
  /**
   * 计算学科指标数据
   */
  async calculateSubjectMetrics(studentId: string, period: string): Promise<SubjectMetrics[]> {
    const [startDate, endDate] = this.getPeriodDateRange(period);
    const db = await getDb();
    
    // 获取作业数据
    const homeworkData = await db
      .select({
        subject: homeworkSubmissions.subject,
        accuracy: homeworkSubmissions.accuracy,
        totalScore: homeworkSubmissions.totalScore,
        maxScore: homeworkSubmissions.maxScore,
        submittedAt: homeworkSubmissions.submittedAt
      })
      .from(homeworkSubmissions)
      .where(and(
        eq(homeworkSubmissions.studentId, studentId),
        eq(homeworkSubmissions.status, 'completed'),
        sql`${homeworkSubmissions.gradedAt} >= ${startDate}`,
        sql`${homeworkSubmissions.gradedAt} <= ${endDate}`
      ));

    // 获取练习数据
    const practiceData = await practiceManager.getStudentPracticeSessions(studentId);

    // 按学科分组计算
    const subjectMap = new Map<string, {
      accuracies: number[];
      scores: number[];
      practiceCount: number;
      totalQuestions: number;
      subjects: Set<string>;
    }>();

    // 处理作业数据
    homeworkData.forEach(item => {
      const subject = item.subject;
      if (!subjectMap.has(subject)) {
        subjectMap.set(subject, {
          accuracies: [],
          scores: [],
          practiceCount: 0,
          totalQuestions: 0,
          subjects: new Set()
        });
      }
      
      const data = subjectMap.get(subject)!;
      if (item.accuracy !== null) {
        data.accuracies.push(item.accuracy);
      }
      if (item.totalScore !== null && item.maxScore !== null && item.maxScore > 0) {
        data.scores.push((item.totalScore / item.maxScore) * 100);
      }
      data.practiceCount++;
      data.subjects.add(subject);
    });

    // 处理练习数据
    practiceData.forEach(session => {
      const subject = session.subject;
      if (!subjectMap.has(subject)) {
        subjectMap.set(subject, {
          accuracies: [],
          scores: [],
          practiceCount: 0,
          totalQuestions: 0,
          subjects: new Set()
        });
      }
      
      const data = subjectMap.get(subject)!;
      if (session.accuracy !== null) {
        data.accuracies.push(session.accuracy);
      }
      if (session.score !== null) {
        data.scores.push(session.score);
      }
      data.totalQuestions += session.totalQuestions;
      data.practiceCount++;
      data.subjects.add(subject);
    });

    // 计算各学科的指标
    const metrics: SubjectMetrics[] = [];
    for (const [subject, data] of subjectMap.entries()) {
      const avgAccuracy = data.accuracies.length > 0 
        ? data.accuracies.reduce((sum, acc) => sum + acc, 0) / data.accuracies.length 
        : 0;
      
      const avgScore = data.scores.length > 0 
        ? data.scores.reduce((sum, score) => sum + score, 0) / data.scores.length 
        : 0;

      // 计算进步速度（简化版本：基于练习频率）
      const progressSpeed = Math.min(100, (data.practiceCount / 10) * 100); // 10次练习为满分

      // 计算雷达图得分（加权平均）
      const radarScore = Math.round(
        avgAccuracy * SUBJECT_WEIGHTS.accuracy +
        progressSpeed * SUBJECT_WEIGHTS.practiceCount +
        avgScore * SUBJECT_WEIGHTS.progressSpeed
      );

      metrics.push({
        subject,
        accuracy: Math.round(avgAccuracy),
        practiceCount: data.practiceCount,
        progressSpeed: Math.round(progressSpeed),
        radarScore: Math.min(100, radarScore),
        totalQuestions: data.totalQuestions,
        averageScore: Math.round(avgScore)
      });
    }

    return metrics.sort((a, b) => b.radarScore - a.radarScore);
  }

  /**
   * 计算时间序列数据
   */
  async calculateTimeSeriesData(studentId: string, period: string): Promise<TimeSeriesData[]> {
    const [startDate, endDate] = this.getPeriodDateRange(period);
    const db = await getDb();
    
    // 获取每日数据
    const dailyData = await db
      .select({
        date: sql`DATE(${homeworkSubmissions.gradedAt})`.as('date'),
        questions: sql`SUM(${homeworkSubmissions.maxScore})`.as('questions'),
        avgAccuracy: sql`AVG(${homeworkSubmissions.accuracy})`.as('avg_accuracy')
      })
      .from(homeworkSubmissions)
      .where(and(
        eq(homeworkSubmissions.studentId, studentId),
        eq(homeworkSubmissions.status, 'completed'),
        sql`${homeworkSubmissions.gradedAt} >= ${startDate}`,
        sql`${homeworkSubmissions.gradedAt} <= ${endDate}`
      ))
      .groupBy(sql`DATE(${homeworkSubmissions.gradedAt})`)
      .orderBy(sql`DATE(${homeworkSubmissions.gradedAt})`);

    const timeSeriesData: TimeSeriesData[] = dailyData.map(day => ({
      date: day.date as string,
      questionsCount: Number(day.questions) || 0,
      accuracy: Math.round(Number(day.avgAccuracy) || 0),
      knowledgeCoverage: 75 // 临时值，需要基于知识点覆盖计算
    }));

    // 补充没有数据的日期
    const dates = this.generateDateRange(startDate, endDate);
    const existingDates = new Set(timeSeriesData.map(d => d.date));
    
    dates.forEach(date => {
      if (!existingDates.has(date)) {
        timeSeriesData.push({
          date,
          questionsCount: 0,
          accuracy: 0,
          knowledgeCoverage: 0
        });
      }
    });

    return timeSeriesData.sort((a, b) => a.date.localeCompare(b.date));
  }

  /**
   * 识别薄弱知识点
   */
  async identifyWeakKnowledgePoints(
    studentId: string, 
    period: string
  ): Promise<WeakKnowledgePoint[]> {
    const db = await getDb();
    
    // 获取学生知识点掌握情况
    const masteryData = await db
      .select()
      .from(schema.knowledgePointMastery)
      .where(eq(schema.knowledgePointMastery.studentId, studentId));

    // 按准确率排序，找出薄弱的知识点
    const weakPoints: WeakKnowledgePoint[] = masteryData
      .filter(m => m.accuracy !== null && m.accuracy !== undefined && (m.accuracy as number) < 70) // 准确率低于70%
      .map(m => ({
        knowledgePoint: m.knowledgePoint || '',
        subject: m.subject || '',
        accuracy: (m.accuracy as number) || 0,
        totalAttempts: (m.totalQuestions as number) || 0,
        improvement: 100 - ((m.accuracy as number) || 0) // 改进潜力
      }))
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 8); // 取前8个最薄弱的

    return weakPoints;
  }

  /**
   * 识别强项知识点
   */
  async identifyStrongKnowledgePoints(
    studentId: string, 
    period: string
  ): Promise<StrongKnowledgePoint[]> {
    const db = await getDb();
    
    // 获取学生知识点掌握情况
    const masteryData = await db
      .select()
      .from(schema.knowledgePointMastery)
      .where(eq(schema.knowledgePointMastery.studentId, studentId));

    // 找出掌握良好的知识点
    const strongPoints: StrongKnowledgePoint[] = masteryData
      .filter(m => m.accuracy !== null && m.accuracy !== undefined && (m.accuracy as number) >= 85 && (m.totalQuestions as number) >= 5) // 准确率85%以上且至少5次练习
      .map(m => ({
        knowledgePoint: m.knowledgePoint || '',
        subject: m.subject || '',
        accuracy: (m.accuracy as number) || 0,
        totalAttempts: (m.totalQuestions as number) || 0,
        mastery: (m.accuracy as number) || 0
      }))
      .sort((a, b) => b.accuracy - a.accuracy)
      .slice(0, 8); // 取前8个最强的

    return strongPoints;
  }

  /**
   * 生成完整的月度学习报告
   */
  async generateMonthlyReport(studentId: string, period: string): Promise<LearningReportData> {
    const [
      subjectMetrics,
      timeSeriesData,
      weakKnowledgePoints,
      strongKnowledgePoints
    ] = await Promise.all([
      this.calculateSubjectMetrics(studentId, period),
      this.calculateTimeSeriesData(studentId, period),
      this.identifyWeakKnowledgePoints(studentId, period),
      this.identifyStrongKnowledgePoints(studentId, period)
    ]);

    // 计算汇总数据
    const totalQuestions = timeSeriesData.reduce((sum, day) => sum + day.questionsCount, 0);
    const averageAccuracy = subjectMetrics.length > 0
      ? Math.round(subjectMetrics.reduce((sum, m) => sum + m.accuracy, 0) / subjectMetrics.length)
      : 0;
    const subjectsStudied = subjectMetrics.map(m => m.subject);
    
    // 找出进步最快和需要关注的学科
    const sortedByScore = [...subjectMetrics].sort((a, b) => b.radarScore - a.radarScore);
    const topImprovingSubject = sortedByScore[0]?.subject || '';
    const needsFocusSubject = sortedByScore[sortedByScore.length - 1]?.subject || '';

    // 估算学习时间（基于题目数量）
    const studyTime = Math.round(totalQuestions * 3); // 假设每题平均3分钟

    // 获取上月数据进行对比
    const monthlyComparison = await this.calculateMonthlyComparison(studentId, period);

    return {
      period,
      studentId,
      subjectMetrics,
      timeSeriesData,
      weakKnowledgePoints,
      strongKnowledgePoints,
      summary: {
        totalQuestions,
        averageAccuracy,
        studyTime,
        subjectsStudied,
        topImprovingSubject,
        needsFocusSubject
      },
      monthlyComparison
    };
  }

  /**
   * 计算月度对比数据
   */
  private async calculateMonthlyComparison(studentId: string, currentPeriod: string) {
    const previousPeriod = this.getPreviousPeriod(currentPeriod);
    if (!previousPeriod) return undefined;

    const [currentData, previousData] = await Promise.all([
      this.calculateSubjectMetrics(studentId, currentPeriod),
      this.calculateSubjectMetrics(studentId, previousPeriod)
    ]);

    const currentAvgAccuracy = currentData.length > 0
      ? currentData.reduce((sum, m) => sum + m.accuracy, 0) / currentData.length
      : 0;
    const previousAvgAccuracy = previousData.length > 0
      ? previousData.reduce((sum, m) => sum + m.accuracy, 0) / previousData.length
      : 0;

    const currentQuestions = currentData.reduce((sum, m) => sum + m.totalQuestions, 0);
    const previousQuestions = previousData.reduce((sum, m) => sum + m.totalQuestions, 0);

    const subjectChanges: Record<string, number> = {};
    currentData.forEach(current => {
      const previous = previousData.find(p => p.subject === current.subject);
      if (previous) {
        subjectChanges[current.subject] = current.radarScore - previous.radarScore;
      }
    });

    return {
      currentPeriod,
      previousPeriod,
      accuracyChange: Math.round(currentAvgAccuracy - previousAvgAccuracy),
      questionsChange: currentQuestions - previousQuestions,
      subjectChanges
    };
  }

  /**
   * 获取时间段的日期范围
   */
  private getPeriodDateRange(period: string): [Date, Date] {
    const [year, month] = period.split('-').map(Number);
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0); // 月末
    endDate.setHours(23, 59, 59, 999);
    return [startDate, endDate];
  }

  /**
   * 获取上一周期
   */
  private getPreviousPeriod(currentPeriod: string): string | null {
    const [year, month] = currentPeriod.split('-').map(Number);
    if (month === 1) {
      return `${year - 1}-12`;
    }
    return `${year}-${String(month - 1).padStart(2, '0')}`;
  }

  /**
   * 生成日期范围
   */
  private generateDateRange(startDate: Date, endDate: Date): string[] {
    const dates: string[] = [];
    const currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      dates.push(currentDate.toISOString().split('T')[0]);
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return dates;
  }

  /**
   * 保存报告到数据库
   */
  async saveReportToDatabase(reportData: LearningReportData): Promise<void> {
    const reportPayload = {
      studentId: reportData.studentId,
      reportType: 'monthly' as const,
      period: reportData.period,
      subjectScores: reportData.subjectMetrics.reduce((acc, m) => {
        acc[m.subject] = {
          score: m.radarScore,
          accuracy: m.accuracy,
          totalQuestions: m.totalQuestions
        };
        return acc;
      }, {} as Record<string, any>),
      totalQuestions: reportData.summary.totalQuestions,
      averageAccuracy: reportData.summary.averageAccuracy,
      weakKnowledgePoints: reportData.weakKnowledgePoints.map(p => p.knowledgePoint),
      strongKnowledgePoints: reportData.strongKnowledgePoints.map(p => p.knowledgePoint),
      studyTime: reportData.summary.studyTime,
      reportData: {
        timeSeriesData: reportData.timeSeriesData,
        subjectMetrics: reportData.subjectMetrics,
        weakKnowledgePoints: reportData.weakKnowledgePoints,
        strongKnowledgePoints: reportData.strongKnowledgePoints,
        summary: reportData.summary,
        monthlyComparison: reportData.monthlyComparison
      }
    };

    // 检查是否已有该周期的报告
    const existingReport = await reportManager.getLatestMonthlyReport(reportData.studentId, reportData.period);
    
    if (existingReport) {
      await reportManager.updateLearningReport(existingReport.id, reportPayload);
    } else {
      await reportManager.createLearningReport(reportPayload);
    }
  }
}

export const learningReportService = new LearningReportService();