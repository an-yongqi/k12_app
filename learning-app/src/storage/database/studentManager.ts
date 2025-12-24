import { eq, and, SQL, like, sql, desc } from "drizzle-orm";
import { getDb } from "./db";
import { 
  students, 
  insertStudentSchema, 
  type Student, 
  type InsertStudent, 
  type UpdateStudent 
} from "./shared/schema";

export class StudentManager {
  async createStudent(data: InsertStudent): Promise<Student> {
    const db = await getDb();
    const validated = insertStudentSchema.parse(data);
    const [student] = await db.insert(students).values(validated).returning();
    return student;
  }

  async getStudentById(id: string): Promise<Student | null> {
    const db = await getDb();
    const [student] = await db.select().from(students).where(eq(students.id, id));
    return student || null;
  }

  async getStudentByEmail(email: string): Promise<Student | null> {
    const db = await getDb();
    const [student] = await db.select().from(students).where(eq(students.email, email));
    return student || null;
  }

  async getAllStudents(options: { 
    skip?: number; 
    limit?: number; 
    grade?: string;
    isActive?: boolean;
  } = {}): Promise<Student[]> {
    const { skip = 0, limit = 100, grade, isActive } = options;
    const db = await getDb();

    const conditions: SQL[] = [];
    if (grade !== undefined) {
      conditions.push(eq(students.grade, grade));
    }
    if (isActive !== undefined) {
      conditions.push(eq(students.isActive, isActive));
    }

    if (conditions.length > 0) {
      return db
        .select()
        .from(students)
        .where(and(...conditions))
        .limit(limit)
        .offset(skip)
        .orderBy(desc(students.createdAt));
    } else {
      return db
        .select()
        .from(students)
        .limit(limit)
        .offset(skip)
        .orderBy(desc(students.createdAt));
    }
  }

  async updateStudent(id: string, data: UpdateStudent): Promise<Student | null> {
    const db = await getDb();
    const [student] = await db
      .update(students)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(students.id, id))
      .returning();
    return student || null;
  }

  async deleteStudent(id: string): Promise<boolean> {
    const db = await getDb();
    const result = await db.delete(students).where(eq(students.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getStudentOptions(): Promise<{ id: string; name: string; grade: string }[]> {
    const db = await getDb();
    return db
      .select({
        id: students.id,
        name: students.name,
        grade: students.grade
      })
      .from(students)
      .where(eq(students.isActive, true))
      .orderBy(students.name);
  }
}

export const studentManager = new StudentManager();