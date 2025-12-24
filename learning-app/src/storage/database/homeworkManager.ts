import { eq, and, SQL, like, sql, desc, inArray } from "drizzle-orm";
import { getDb } from "./db";
import { 
  homeworkSubmissions, 
  insertHomeworkSubmissionSchema, 
  updateHomeworkSubmissionSchema,
  type HomeworkSubmission, 
  type InsertHomeworkSubmission, 
  type UpdateHomeworkSubmission 
} from "./shared/schema";

export class HomeworkManager {
  async createSubmission(data: InsertHomeworkSubmission): Promise<HomeworkSubmission> {
    const db = await getDb();
    const validated = insertHomeworkSubmissionSchema.parse(data);
    const [submission] = await db.insert(homeworkSubmissions).values(validated).returning();
    return submission;
  }

  async getSubmissionById(id: string): Promise<HomeworkSubmission | null> {
    const db = await getDb();
    const [submission] = await db.select().from(homeworkSubmissions).where(eq(homeworkSubmissions.id, id));
    return submission || null;
  }

  async getStudentSubmissions(studentId: string, options: {
    subject?: string;
    status?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<HomeworkSubmission[]> {
    const { subject, status, limit = 50, offset = 0 } = options;
    const db = await getDb();

    const conditions: SQL[] = [eq(homeworkSubmissions.studentId, studentId)];
    
    if (subject) {
      conditions.push(eq(homeworkSubmissions.subject, subject));
    }
    if (status) {
      conditions.push(eq(homeworkSubmissions.status, status));
    }

    return db
      .select()
      .from(homeworkSubmissions)
      .where(and(...conditions))
      .orderBy(desc(homeworkSubmissions.submittedAt))
      .limit(limit)
      .offset(offset);
  }

  async getAllSubmissions(options: {
    subject?: string;
    status?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<HomeworkSubmission[]> {
    const { subject, status, limit = 50, offset = 0 } = options;
    const db = await getDb();

    const conditions: SQL[] = [];
    
    if (subject) {
      conditions.push(eq(homeworkSubmissions.subject, subject));
    }
    if (status) {
      conditions.push(eq(homeworkSubmissions.status, status));
    }

    return db
      .select()
      .from(homeworkSubmissions)
      .where(and(...conditions))
      .orderBy(desc(homeworkSubmissions.submittedAt))
      .limit(limit)
      .offset(offset);
  }

  async getSubmissionsByStatus(status: string, limit: number = 100): Promise<HomeworkSubmission[]> {
    const db = await getDb();
    return db
      .select()
      .from(homeworkSubmissions)
      .where(eq(homeworkSubmissions.status, status))
      .orderBy(desc(homeworkSubmissions.submittedAt))
      .limit(limit);
  }

  async updateSubmission(id: string, data: UpdateHomeworkSubmission): Promise<HomeworkSubmission | null> {
    const db = await getDb();
    const validated = updateHomeworkSubmissionSchema.parse(data);
    const [submission] = await db
      .update(homeworkSubmissions)
      .set(validated)
      .where(eq(homeworkSubmissions.id, id))
      .returning();
    return submission || null;
  }

  async updateSubmissionStatus(id: string, status: string, additionalData?: {
    totalScore?: number;
    maxScore?: number;
    accuracy?: number;
    gradingResult?: any;
    errorMessage?: string;
  }): Promise<HomeworkSubmission | null> {
    const db = await getDb();
    const updateData: UpdateHomeworkSubmission = { 
      status,
      gradedAt: new Date()
    };
    
    if (additionalData) {
      Object.assign(updateData, additionalData);
    }

    const [submission] = await db
      .update(homeworkSubmissions)
      .set(updateData)
      .where(eq(homeworkSubmissions.id, id))
      .returning();
    return submission || null;
  }

  async deleteSubmission(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(homeworkSubmissions).where(eq(homeworkSubmissions.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getSubmissionStats(studentId?: string): Promise<{
    total: number;
    pending: number;
    grading: number;
    completed: number;
    failed: number;
  }> {
    const db = await getDb();
    
    let whereCondition: SQL;
    if (studentId) {
      whereCondition = eq(homeworkSubmissions.studentId, studentId);
    } else {
      whereCondition = sql`1=1`; // 总是true的条件
    }

    const submissions = await db
      .select({ status: homeworkSubmissions.status })
      .from(homeworkSubmissions)
      .where(whereCondition);

    const stats = {
      total: submissions.length,
      pending: 0,
      grading: 0,
      completed: 0,
      failed: 0
    };

    submissions.forEach(sub => {
      switch (sub.status) {
        case 'pending':
          stats.pending++;
          break;
        case 'grading':
          stats.grading++;
          break;
        case 'completed':
          stats.completed++;
          break;
        case 'failed':
          stats.failed++;
          break;
      }
    });

    return stats;
  }
}

export const homeworkManager = new HomeworkManager();