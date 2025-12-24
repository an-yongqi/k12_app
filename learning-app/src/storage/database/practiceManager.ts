import { eq, and, SQL, like, sql, desc, inArray } from "drizzle-orm";
import { getDb } from "./db";
import { 
  practiceSessions, 
  insertPracticeSessionSchema,
  updatePracticeSessionSchema,
  type PracticeSession, 
  type InsertPracticeSession, 
  type UpdatePracticeSession 
} from "./shared/schema";

export class PracticeManager {
  async createPracticeSession(data: InsertPracticeSession): Promise<PracticeSession> {
    const db = await getDb();
    const validated = insertPracticeSessionSchema.parse(data);
    const [session] = await db.insert(practiceSessions).values(validated).returning();
    return session;
  }

  async getPracticeSessionById(id: string): Promise<PracticeSession | null> {
    const db = await getDb();
    const [session] = await db.select().from(practiceSessions).where(eq(practiceSessions.id, id));
    return session || null;
  }

  async getStudentPracticeSessions(studentId: string, options: {
    subject?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<PracticeSession[]> {
    const { subject, limit = 50, offset = 0 } = options;
    const db = await getDb();

    const conditions: SQL[] = [eq(practiceSessions.studentId, studentId)];
    
    if (subject) {
      conditions.push(eq(practiceSessions.subject, subject));
    }

    return db
      .select()
      .from(practiceSessions)
      .where(and(...conditions))
      .orderBy(desc(practiceSessions.startTime))
      .limit(limit)
      .offset(offset);
  }

  async updatePracticeSession(id: string, data: UpdatePracticeSession): Promise<PracticeSession | null> {
    const db = await getDb();
    const validated = updatePracticeSessionSchema.parse(data);
    const [session] = await db
      .update(practiceSessions)
      .set(validated)
      .where(eq(practiceSessions.id, id))
      .returning();
    return session || null;
  }

  async completePracticeSession(id: string, data: {
    userAnswers: any[];
    correctCount: number;
    score: number;
    accuracy: number;
    duration: number;
  }): Promise<PracticeSession | null> {
    const db = await getDb();
    const [session] = await db
      .update(practiceSessions)
      .set({
        ...data,
        endTime: new Date()
      })
      .where(eq(practiceSessions.id, id))
      .returning();
    return session || null;
  }

  async deletePracticeSession(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(practiceSessions).where(eq(practiceSessions.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getStudentPracticeStats(studentId: string, subject?: string): Promise<{
    totalSessions: number;
    totalQuestions: number;
    totalCorrect: number;
    averageAccuracy: number;
    averageScore: number;
    totalDuration: number;
  }> {
    const db = await getDb();

    const conditions: SQL[] = [eq(practiceSessions.studentId, studentId)];
    if (subject) {
      conditions.push(eq(practiceSessions.subject, subject));
    }

    const sessions = await db
      .select()
      .from(practiceSessions)
      .where(and(...conditions));

    const stats = {
      totalSessions: sessions.length,
      totalQuestions: 0,
      totalCorrect: 0,
      averageAccuracy: 0,
      averageScore: 0,
      totalDuration: 0
    };

    const validSessions = sessions.filter(s => s.accuracy !== null && s.score !== null);

    sessions.forEach(session => {
      stats.totalQuestions += session.totalQuestions;
      stats.totalCorrect += session.correctCount;
      stats.totalDuration += session.duration || 0;
    });

    if (validSessions.length > 0) {
      stats.averageAccuracy = Math.round(
        validSessions.reduce((sum, s) => sum + (s.accuracy || 0), 0) / validSessions.length
      );
      stats.averageScore = Math.round(
        validSessions.reduce((sum, s) => sum + (s.score || 0), 0) / validSessions.length
      );
    }

    return stats;
  }

  async getRecentPracticeSessions(studentId: string, days: number = 7): Promise<PracticeSession[]> {
    const db = await getDb();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return db
      .select()
      .from(practiceSessions)
      .where(and(
        eq(practiceSessions.studentId, studentId),
        sql`${practiceSessions.startTime} >= ${cutoffDate}`
      ))
      .orderBy(desc(practiceSessions.startTime));
  }

  async getSubjectPracticeStats(studentId: string): Promise<Array<{
    subject: string;
    totalSessions: number;
    averageAccuracy: number;
    averageScore: number;
    totalQuestions: number;
  }>> {
    const db = await getDb();

    const sessions = await db
      .select({
        subject: practiceSessions.subject,
        totalQuestions: practiceSessions.totalQuestions,
        correctCount: practiceSessions.correctCount,
        accuracy: practiceSessions.accuracy,
        score: practiceSessions.score,
      })
      .from(practiceSessions)
      .where(eq(practiceSessions.studentId, studentId));

    // 按学科分组统计
    const subjectStats: { [key: string]: {
      totalSessions: number;
      totalQuestions: number;
      totalCorrect: number;
      totalAccuracy: number;
      totalScore: number;
      validSessions: number;
    } } = {};

    sessions.forEach(session => {
      const subject = session.subject;
      if (!subjectStats[subject]) {
        subjectStats[subject] = {
          totalSessions: 0,
          totalQuestions: 0,
          totalCorrect: 0,
          totalAccuracy: 0,
          totalScore: 0,
          validSessions: 0
        };
      }

      subjectStats[subject].totalSessions++;
      subjectStats[subject].totalQuestions += session.totalQuestions;
      subjectStats[subject].totalCorrect += session.correctCount;

      if (session.accuracy !== null) {
        subjectStats[subject].totalAccuracy += session.accuracy;
        subjectStats[subject].validSessions++;
      }
      if (session.score !== null) {
        subjectStats[subject].totalScore += session.score;
      }
    });

    return Object.entries(subjectStats).map(([subject, stats]) => ({
      subject,
      totalSessions: stats.totalSessions,
      averageAccuracy: stats.validSessions > 0 ? Math.round(stats.totalAccuracy / stats.validSessions) : 0,
      averageScore: stats.totalSessions > 0 ? Math.round(stats.totalScore / stats.totalSessions) : 0,
      totalQuestions: stats.totalQuestions
    }));
  }
}

export const practiceManager = new PracticeManager();