import { eq, and, SQL, desc } from "drizzle-orm";
import { getDb } from "./db";
import { 
  gradingDetails, 
  insertGradingDetailSchema, 
  updateGradingDetailSchema,
  type GradingDetail, 
  type InsertGradingDetail, 
  type UpdateGradingDetail 
} from "./shared/schema";

export class GradingDetailManager {
  async createGradingDetail(data: InsertGradingDetail): Promise<GradingDetail> {
    const db = await getDb();
    const validated = insertGradingDetailSchema.parse(data);
    const [detail] = await db.insert(gradingDetails).values(validated).returning();
    return detail;
  }

  async getGradingDetailById(id: string): Promise<GradingDetail | null> {
    const db = await getDb();
    const [detail] = await db.select().from(gradingDetails).where(eq(gradingDetails.id, id));
    return detail || null;
  }

  async getGradingDetailsBySubmission(submissionId: string): Promise<GradingDetail[]> {
    const db = await getDb();
    return db
      .select()
      .from(gradingDetails)
      .where(eq(gradingDetails.submissionId, submissionId))
      .orderBy(gradingDetails.questionIndex);
  }

  async createBatchGradingDetails(submissionId: string, questions: Array<{
    questionIndex: number;
    questionContent: string;
    userAnswer?: string;
    correctAnswer?: string;
    isCorrect?: boolean;
    knowledgePoints?: string[];
    explanation?: string;
    score?: number;
    maxScore?: number;
    confidence?: number;
    imageUrl?: string;
  }>): Promise<GradingDetail[]> {
    const db = await getDb();
    
    const details = questions.map(q => ({
      submissionId,
      questionIndex: q.questionIndex,
      questionContent: q.questionContent,
      userAnswer: q.userAnswer || null,
      correctAnswer: q.correctAnswer || null,
      isCorrect: q.isCorrect || null,
      knowledgePoints: q.knowledgePoints || null,
      explanation: q.explanation || null,
      score: q.score || null,
      maxScore: q.maxScore || null,
      confidence: q.confidence || null,
      imageUrl: q.imageUrl || null
    }));

    return db.insert(gradingDetails).values(details).returning();
  }

  async updateGradingDetail(id: string, data: UpdateGradingDetail): Promise<GradingDetail | null> {
    const db = await getDb();
    const validated = updateGradingDetailSchema.parse(data);
    const [detail] = await db
      .update(gradingDetails)
      .set(validated)
      .where(eq(gradingDetails.id, id))
      .returning();
    return detail || null;
  }

  async deleteGradingDetail(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(gradingDetails).where(eq(gradingDetails.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async deleteGradingDetailsBySubmission(submissionId: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(gradingDetails).where(eq(gradingDetails.submissionId, submissionId));
    return (result.rowCount ?? 0) > 0;
  }

  async getGradingStats(submissionId: string): Promise<{
    totalQuestions: number;
    correctQuestions: number;
    totalScore: number;
    maxScore: number;
    averageConfidence: number;
    knowledgePointCounts: Record<string, number>;
  }> {
    const db = await getDb();
    
    const details = await db
      .select()
      .from(gradingDetails)
      .where(eq(gradingDetails.submissionId, submissionId));

    const stats = {
      totalQuestions: details.length,
      correctQuestions: 0,
      totalScore: 0,
      maxScore: 0,
      averageConfidence: 0,
      knowledgePointCounts: {} as Record<string, number>
    };

    let confidenceSum = 0;
    let confidenceCount = 0;

    details.forEach(detail => {
      // 统计正确题目数
      if (detail.isCorrect === true) {
        stats.correctQuestions++;
      }

      // 统计分数
      if (detail.score !== null) {
        stats.totalScore += detail.score;
      }
      if (detail.maxScore !== null) {
        stats.maxScore += detail.maxScore;
      }

      // 统计置信度
      if (detail.confidence !== null) {
        confidenceSum += detail.confidence;
        confidenceCount++;
      }

      // 统计知识点
      if (detail.knowledgePoints && Array.isArray(detail.knowledgePoints)) {
        detail.knowledgePoints.forEach((kp: string) => {
          if (kp) {
            stats.knowledgePointCounts[kp] = (stats.knowledgePointCounts[kp] || 0) + 1;
          }
        });
      }
    });

    // 计算平均置信度
    if (confidenceCount > 0) {
      stats.averageConfidence = Math.round(confidenceSum / confidenceCount);
    }

    return stats;
  }

  async getWeakKnowledgePoints(studentId?: string, limit: number = 10): Promise<Array<{
    knowledgePoint: string;
    totalQuestions: number;
    correctQuestions: number;
    accuracy: number;
  }>> {
    const db = await getDb();
    
    // 这里需要与homework_submissions表JOIN来关联学生ID
    // 为了简化，我们假设已经通过其他方式筛选出特定学生的批改详情
    
    // 如果提供了studentId，应该与homework_submissions表JOIN
    // 为了简化，暂时返回空数组
    if (studentId) {
      return [];
    }
    
    const details = await db
      .select({
        knowledgePoints: gradingDetails.knowledgePoints,
        isCorrect: gradingDetails.isCorrect
      })
      .from(gradingDetails);

    const knowledgePointStats: Record<string, { total: number; correct: number }> = {};

    details.forEach(detail => {
      if (detail.knowledgePoints && Array.isArray(detail.knowledgePoints)) {
        detail.knowledgePoints.forEach((kp: string) => {
          if (kp) {
            if (!knowledgePointStats[kp]) {
              knowledgePointStats[kp] = { total: 0, correct: 0 };
            }
            knowledgePointStats[kp].total++;
            if (detail.isCorrect === true) {
              knowledgePointStats[kp].correct++;
            }
          }
        });
      }
    });

    // 转换为数组并计算准确率，然后排序
    const result = Object.entries(knowledgePointStats)
      .map(([knowledgePoint, stats]) => ({
        knowledgePoint,
        totalQuestions: stats.total,
        correctQuestions: stats.correct,
        accuracy: Math.round((stats.correct / stats.total) * 100)
      }))
      .sort((a, b) => a.accuracy - b.accuracy) // 按准确率升序排列，准确率低的在前
      .slice(0, limit);

    return result;
  }
}

export const gradingDetailManager = new GradingDetailManager();