import { eq, and, SQL, like, sql, desc } from "drizzle-orm";
import { getDb } from "./db";
import { 
  knowledgePoints, 
  insertKnowledgePointSchema, 
  updateKnowledgePointSchema,
  type KnowledgePoint, 
  type InsertKnowledgePoint, 
  type UpdateKnowledgePoint 
} from "./shared/schema";

export class KnowledgePointManager {
  async createKnowledgePoint(data: InsertKnowledgePoint): Promise<KnowledgePoint> {
    const db = await getDb();
    const validated = insertKnowledgePointSchema.parse(data);
    const result = await db.insert(knowledgePoints).values(validated).returning();
    return result[0];
  }

  async getKnowledgePointById(id: string): Promise<KnowledgePoint | null> {
    const db = await getDb();
    const [point] = await db.select().from(knowledgePoints).where(eq(knowledgePoints.id, id));
    return point || null;
  }

  async getKnowledgePointsBySubject(subject: string, grade?: string): Promise<KnowledgePoint[]> {
    const db = await getDb();
    
    const conditions: SQL[] = [
      eq(knowledgePoints.subject, subject),
      eq(knowledgePoints.isActive, true)
    ];
    
    if (grade) {
      conditions.push(eq(knowledgePoints.grade, grade));
    }

    return db
      .select()
      .from(knowledgePoints)
      .where(and(...conditions))
      .orderBy(knowledgePoints.level, knowledgePoints.sortOrder);
  }

  async getKnowledgePointsTree(subject: string, grade: string): Promise<{
    level1: KnowledgePoint[];
    level2: Record<string, KnowledgePoint[]>;
    fullTree: Array<KnowledgePoint & { children: KnowledgePoint[] }>;
  }> {
    const db = await getDb();
    
    const allPoints = await db
      .select()
      .from(knowledgePoints)
      .where(and(
        eq(knowledgePoints.subject, subject),
        eq(knowledgePoints.grade, grade),
        eq(knowledgePoints.isActive, true)
      ))
      .orderBy(knowledgePoints.level, knowledgePoints.sortOrder);

    // 按层级分组
    const level1 = allPoints.filter(p => p.level === 1);
    const level2 = allPoints.filter(p => p.level === 2);

    // 构建父子关系
    const level2ByParent: Record<string, KnowledgePoint[]> = {};
    level2.forEach(point => {
      if (point.parentId) {
        if (!level2ByParent[point.parentId]) {
          level2ByParent[point.parentId] = [];
        }
        level2ByParent[point.parentId].push(point);
      }
    });

    // 构建完整的树形结构
    const fullTree: Array<KnowledgePoint & { children: KnowledgePoint[] }> = [];
    level1.forEach(parent => {
      fullTree.push({
        ...parent,
        children: level2ByParent[parent.id] || []
      });
    });

    return {
      level1,
      level2: level2ByParent,
      fullTree
    };
  }

  async getKnowledgePointsByGrade(grade: string): Promise<KnowledgePoint[]> {
    const db = await getDb();
    return db
      .select()
      .from(knowledgePoints)
      .where(and(
        eq(knowledgePoints.grade, grade),
        eq(knowledgePoints.isActive, true)
      ))
      .orderBy(knowledgePoints.subject, knowledgePoints.level, knowledgePoints.sortOrder);
  }

  async updateKnowledgePoint(id: string, data: UpdateKnowledgePoint): Promise<KnowledgePoint | null> {
    const db = await getDb();
    const validated = updateKnowledgePointSchema.parse(data);
    const [point] = await db
      .update(knowledgePoints)
      .set({ ...validated, updatedAt: new Date() })
      .where(eq(knowledgePoints.id, id))
      .returning();
    return point || null;
  }

  async deleteKnowledgePoint(id: string): Promise<boolean> {
    const db = await getDb();
    // 软删除：设置为非活跃状态
    const result = await db
      .update(knowledgePoints)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(knowledgePoints.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async searchKnowledgePoints(keyword: string, subject?: string, grade?: string): Promise<KnowledgePoint[]> {
    const db = await getDb();
    
    const conditions: SQL[] = [
      sql`${knowledgePoints.name} ILIKE ${`%${keyword}%`}`,
      eq(knowledgePoints.isActive, true)
    ];
    
    if (subject) {
      conditions.push(eq(knowledgePoints.subject, subject));
    }
    if (grade) {
      conditions.push(eq(knowledgePoints.grade, grade));
    }

    return db
      .select()
      .from(knowledgePoints)
      .where(and(...conditions))
      .orderBy(knowledgePoints.level, knowledgePoints.sortOrder)
      .limit(50);
  }

  async getKnowledgePointPaths(subject: string, grade: string): Promise<string[]> {
    const db = await getDb();
    
    const paths = await db
      .select({ path: knowledgePoints.path })
      .from(knowledgePoints)
      .where(and(
        eq(knowledgePoints.subject, subject),
        eq(knowledgePoints.grade, grade),
        eq(knowledgePoints.isActive, true),
        eq(knowledgePoints.level, 2) // 只获取二级知识点的路径
      ))
      .orderBy(knowledgePoints.sortOrder);

    return paths.map(p => p.path);
  }

  /**
   * 获取学生的薄弱知识点
   */
  async getStudentWeakKnowledgePoints(
    studentId: string, 
    options: { subject: string; limit?: number; grade?: string }
  ): Promise<KnowledgePoint[]> {
    const db = await getDb();
    const { subject, limit = 5, grade } = options;

    // 这里应该基于学生的练习记录和批改结果来分析薄弱知识点
    // 暂时返回该学科下的一些知识点作为示例
    const points = await db
      .select()
      .from(knowledgePoints)
      .where(and(
        eq(knowledgePoints.subject, subject),
        grade ? eq(knowledgePoints.grade, grade) : sql`${knowledgePoints.grade} IS NOT NULL`,
        eq(knowledgePoints.isActive, true)
      ))
      .orderBy(sql`RANDOM()`)
      .limit(limit);

    return points;
  }

  /**
   * 更新知识点统计信息
   */
  async updateKnowledgePointStats(
    knowledgePointId: string,
    stats: { 
      correctCount?: number; 
      incorrectCount?: number; 
      lastPracticed?: Date;
    }
  ): Promise<void> {
    // 这里可以在知识点表中添加统计字段，或者创建单独的统计表
    // 暂时作为空实现
    console.log(`Updated stats for knowledge point ${knowledgePointId}:`, stats);
  }
}

export const knowledgePointManager = new KnowledgePointManager();