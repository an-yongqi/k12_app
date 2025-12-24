import { eq, and, SQL, like, sql, desc, inArray, or } from "drizzle-orm";
import { getDb } from "./db";
import { 
  questions, 
  insertQuestionSchema, 
  type Question, 
  type InsertQuestion, 
  type UpdateQuestion 
} from "./shared/schema";

export class QuestionManager {
  async createQuestion(data: InsertQuestion): Promise<Question> {
    const db = await getDb();
    const validated = insertQuestionSchema.parse(data);
    const [question] = await db.insert(questions).values(validated).returning();
    return question;
  }

  async getQuestionById(id: string): Promise<Question | null> {
    const db = await getDb();
    const [question] = await db.select().from(questions).where(eq(questions.id, id));
    return question || null;
  }

  async getQuestionsBySubject(subject: string, options: {
    difficulty?: string;
    grade?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<Question[]> {
    const { difficulty, grade, limit = 50, offset = 0 } = options;
    const db = await getDb();

    const conditions: SQL[] = [
      eq(questions.subject, subject),
      eq(questions.isActive, true)
    ];
    
    if (difficulty) {
      conditions.push(eq(questions.difficulty, difficulty));
    }
    if (grade) {
      conditions.push(eq(questions.grade, grade));
    }

    return db
      .select()
      .from(questions)
      .where(and(...conditions))
      .orderBy(sql`RANDOM()`)
      .limit(limit)
      .offset(offset);
  }

  async getQuestionsByKnowledgePoints(knowledgePoints: string[], options: {
    subject?: string;
    grade?: string;
    limit?: number;
  } = {}): Promise<Question[]> {
    const { subject, grade, limit = 10 } = options;
    const db = await getDb();

    const conditions: SQL[] = [
      eq(questions.isActive, true)
    ];

    // 构建知识点匹配条件
    if (knowledgePoints.length > 0) {
      const kpConditions = knowledgePoints.map(kp => 
        sql`${questions.knowledgePoints}::jsonb ? ${kp}`
      ).filter(Boolean) as SQL[];
      if (kpConditions.length > 0) {
        const orCondition = or(...kpConditions);
        if (orCondition) {
          conditions.push(orCondition);
        }
      }
    }

    if (subject) {
      conditions.push(eq(questions.subject, subject));
    }
    if (grade) {
      conditions.push(eq(questions.grade, grade));
    }

    return db
      .select()
      .from(questions)
      .where(and(...conditions))
      .orderBy(sql`RANDOM()`)
      .limit(limit);
  }

  async getRandomQuestions(subject: string, count: number = 10, options: {
    difficulty?: string;
    grade?: string;
    excludeIds?: string[];
  } = {}): Promise<Question[]> {
    const { difficulty, grade, excludeIds = [] } = options;
    const db = await getDb();

    const conditions: SQL[] = [
      eq(questions.subject, subject),
      eq(questions.isActive, true)
    ];
    
    if (difficulty) {
      conditions.push(eq(questions.difficulty, difficulty));
    }
    if (grade) {
      conditions.push(eq(questions.grade, grade));
    }
    if (excludeIds.length > 0) {
      conditions.push(sql`NOT (${inArray(questions.id, excludeIds)})`);
    }

    return db
      .select()
      .from(questions)
      .where(and(...conditions))
      .orderBy(sql`RANDOM()`)
      .limit(count);
  }

  async searchQuestions(keyword: string, options: {
    subject?: string;
    difficulty?: string;
    grade?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<Question[]> {
    const { subject, difficulty, grade, limit = 50, offset = 0 } = options;
    const db = await getDb();

    const conditions: SQL[] = [
      eq(questions.isActive, true)
    ];

    const keywordCondition = or(
      like(questions.content, `%${keyword}%`),
      like(questions.explanation, `%${keyword}%`)
    );
    if (keywordCondition) {
      conditions.push(keywordCondition);
    }
    
    if (subject) {
      conditions.push(eq(questions.subject, subject));
    }
    if (difficulty) {
      conditions.push(eq(questions.difficulty, difficulty));
    }
    if (grade) {
      conditions.push(eq(questions.grade, grade));
    }

    return db
      .select()
      .from(questions)
      .where(and(...conditions))
      .orderBy(desc(questions.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async updateQuestion(id: string, data: UpdateQuestion): Promise<Question | null> {
    const db = await getDb();
    const [question] = await db
      .update(questions)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(questions.id, id))
      .returning();
    return question || null;
  }

  async deleteQuestion(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(questions).where(eq(questions.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getQuestionsByIds(ids: string[]): Promise<Question[]> {
    const db = await getDb();
    if (ids.length === 0) return [];
    
    return db
      .select()
      .from(questions)
      .where(and(
        inArray(questions.id, ids),
        eq(questions.isActive, true)
      ));
  }

  async getSubjectQuestionCounts(subject: string): Promise<{
    easy: number;
    medium: number;
    hard: number;
    total: number;
  }> {
    const db = await getDb();
    
    const questionsData = await db
      .select({ difficulty: questions.difficulty })
      .from(questions)
      .where(and(
        eq(questions.subject, subject),
        eq(questions.isActive, true)
      ));

    const counts = {
      easy: 0,
      medium: 0,
      hard: 0,
      total: questionsData.length
    };

    questionsData.forEach(q => {
      if (q.difficulty in counts) {
        counts[q.difficulty as keyof typeof counts]++;
      }
    });

    return counts;
  }
}

export const questionManager = new QuestionManager();