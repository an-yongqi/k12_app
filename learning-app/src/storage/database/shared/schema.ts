import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  timestamp,
  boolean,
  integer,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { createSchemaFactory } from "drizzle-zod";
import { z } from "zod";

// 用户表（用于注册登录）
export const users = pgTable(
  "users",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    username: varchar("username", { length: 64 }).unique().notNull(),
    password: varchar("password", { length: 255 }).notNull(), // 存储哈希后的密码
    name: varchar("name", { length: 128 }).notNull(),
    grade: varchar("grade", { length: 64 }).notNull(), // 年级
    email: varchar("email", { length: 255 }).unique(),
    phone: varchar("phone", { length: 20 }),
    avatar: text("avatar"), // 头像URL
    isActive: boolean("is_active").default(true).notNull(),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    usernameIdx: index("users_username_idx").on(table.username),
    emailIdx: index("users_email_idx").on(table.email),
  })
);

// 学生表
export const students = pgTable(
  "students",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: varchar("user_id", { length: 36 })
      .unique()
      .references(() => users.id, { onDelete: "cascade" }), // 关联用户表
    name: varchar("name", { length: 128 }).notNull(),
    grade: varchar("grade", { length: 64 }).notNull(), // 年级
    email: varchar("email", { length: 255 }).unique(),
    phone: varchar("phone", { length: 20 }),
    isActive: boolean("is_active").default(true).notNull(),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    emailIdx: index("students_email_idx").on(table.email),
    userIdIdx: index("students_user_id_idx").on(table.userId),
  })
);

// 作业上传记录表
export const homeworkSubmissions = pgTable(
  "homework_submissions",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    studentId: varchar("student_id", { length: 36 })
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    fileName: varchar("file_name", { length: 255 }).notNull(),
    fileUrl: text("file_url"), // 文件存储路径
    fileType: varchar("file_type", { length: 50 }).notNull(), // image/png, application/pdf
    fileSize: integer("file_size"), // 文件大小（字节）
    grade: varchar("grade", { length: 64 }).notNull(), // 年级
    subject: varchar("subject", { length: 64 }).notNull(), // 学科
    status: varchar("status", { length: 20 })
      .notNull()
      .default("pending"), // pending, grading, completed, failed
    totalScore: integer("total_score"), // 总分
    maxScore: integer("max_score"), // 满分
    accuracy: integer("accuracy"), // 正确率百分比
    gradingResult: jsonb("grading_result"), // 批改结果详情
    errorMessage: text("error_message"), // 错误信息
    submittedAt: timestamp("submitted_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    gradedAt: timestamp("graded_at", { withTimezone: true }),
  },
  (table) => ({
    studentIdx: index("homework_submissions_student_idx").on(table.studentId),
    statusIdx: index("homework_submissions_status_idx").on(table.status),
    subjectIdx: index("homework_submissions_subject_idx").on(table.subject),
  })
);

// 题目表
export const questions = pgTable(
  "questions",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    content: text("content").notNull(), // 题目内容
    options: jsonb("options"), // 选择题选项
    correctAnswer: text("correct_answer").notNull(), // 正确答案
    explanation: text("explanation"), // 题目解析
    knowledgePoints: jsonb("knowledge_points"), // 知识点数组
    difficulty: varchar("difficulty", { length: 20 })
      .notNull()
      .default("medium"), // easy, medium, hard
    subject: varchar("subject", { length: 64 }).notNull(), // 学科
    grade: varchar("grade", { length: 64 }).notNull(), // 适用年级
    questionType: varchar("question_type", { length: 50 })
      .notNull()
      .default("choice"), // choice, fill, essay
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    subjectIdx: index("questions_subject_idx").on(table.subject),
    difficultyIdx: index("questions_difficulty_idx").on(table.difficulty),
  })
);

// 练习记录表
export const practiceSessions = pgTable(
  "practice_sessions",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    studentId: varchar("student_id", { length: 36 })
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    subject: varchar("subject", { length: 64 }).notNull(),
    questionIds: jsonb("question_ids").notNull(), // 题目ID数组
    userAnswers: jsonb("user_answers"), // 用户答案数组
    correctCount: integer("correct_count").notNull().default(0),
    totalQuestions: integer("total_questions").notNull(),
    score: integer("score"), // 得分
    accuracy: integer("accuracy"), // 正确率百分比
    duration: integer("duration"), // 用时（秒）
    startTime: timestamp("start_time", { withTimezone: true })
      .defaultNow()
      .notNull(),
    endTime: timestamp("end_time", { withTimezone: true }),
  },
  (table) => ({
    studentIdx: index("practice_sessions_student_idx").on(table.studentId),
    subjectIdx: index("practice_sessions_subject_idx").on(table.subject),
  })
);

// 知识点掌握情况表
export const knowledgePointMastery = pgTable(
  "knowledge_point_mastery",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    studentId: varchar("student_id", { length: 36 })
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    knowledgePoint: varchar("knowledge_point", { length: 128 }).notNull(),
    subject: varchar("subject", { length: 64 }).notNull(),
    grade: varchar("grade", { length: 64 }).notNull(),
    totalQuestions: integer("total_questions").notNull().default(0), // 总题数
    correctQuestions: integer("correct_questions").notNull().default(0), // 正确题数
    accuracy: integer("accuracy"), // 正确率百分比
    lastPracticedAt: timestamp("last_practiced_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    studentKnowledgeIdx: index("knowledge_point_mastery_student_knowledge_idx").on(table.studentId, table.knowledgePoint),
    subjectIdx: index("knowledge_point_mastery_subject_idx").on(table.subject),
  })
);

// 学习报告表
export const learningReports = pgTable(
  "learning_reports",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    studentId: varchar("student_id", { length: 36 })
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    reportType: varchar("report_type", { length: 20 })
      .notNull(), // monthly, yearly
    period: varchar("period", { length: 20 }).notNull(), // 2024-06, 2024
    subjectScores: jsonb("subject_scores"), // 各科成绩
    totalQuestions: integer("total_questions").notNull().default(0),
    averageAccuracy: integer("average_accuracy"), // 平均正确率
    weakKnowledgePoints: jsonb("weak_knowledge_points"), // 薄弱知识点
    strongKnowledgePoints: jsonb("strong_knowledge_points"), // 强项知识点
    studyTime: integer("study_time"), // 学习时间（分钟）
    reportData: jsonb("report_data"), // 详细报告数据
    generatedAt: timestamp("generated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    studentIdx: index("learning_reports_student_idx").on(table.studentId),
    typePeriodIdx: index("learning_reports_type_period_idx").on(table.reportType, table.period),
  })
);

// 知识点表
export const knowledgePoints = pgTable(
  "knowledge_points",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    name: varchar("name", { length: 128 }).notNull(), // 知识点名称
    parentId: varchar("parent_id", { length: 36 }), // 父知识点ID
    level: integer("level").notNull(), // 层级：1一级，2二级，3三级
    path: varchar("path", { length: 500 }).notNull(), // 层级路径，如 "相交线与平行线/对顶角、邻补角"
    subject: varchar("subject", { length: 64 }).notNull(), // 学科
    grade: varchar("grade", { length: 64 }).notNull(), // 适用年级
    description: text("description"), // 知识点描述
    isActive: boolean("is_active").default(true).notNull(),
    sortOrder: integer("sort_order").default(0), // 排序字段
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => ({
    parentIdx: index("knowledge_points_parent_idx").on(table.parentId),
    subjectGradeIdx: index("knowledge_points_subject_grade_idx").on(table.subject, table.grade),
    levelIdx: index("knowledge_points_level_idx").on(table.level),
  })
);

// 批改结果详情表（用于存储每个题目的批改结果）
export const gradingDetails = pgTable(
  "grading_details",
  {
    id: varchar("id", { length: 36 })
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    submissionId: varchar("submission_id", { length: 36 })
      .notNull()
      .references(() => homeworkSubmissions.id, { onDelete: "cascade" }),
    questionIndex: integer("question_index").notNull(), // 题目序号
    questionContent: text("question_content").notNull(), // 题目内容
    userAnswer: text("user_answer"), // 学生答案
    correctAnswer: text("correct_answer"), // 正确答案
    isCorrect: boolean("is_correct"), // 是否正确
    knowledgePoints: jsonb("knowledge_points"), // 关联的知识点
    explanation: text("explanation"), // 题目解析
    score: integer("score"), // 本题得分
    maxScore: integer("max_score"), // 本题满分
    confidence: integer("confidence"), // AI批改置信度 0-100
    imageUrl: text("image_url"), // 题目图片URL
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    submissionIdx: index("grading_details_submission_idx").on(table.submissionId),
    questionIdx: index("grading_details_question_idx").on(table.questionIndex),
  })
);

// Zod schemas for validation
const { createInsertSchema: createCoercedInsertSchema } = createSchemaFactory({
  coerce: { date: true },
});

export const insertUserSchema = createCoercedInsertSchema(users).pick({
  username: true,
  password: true,
  name: true,
  grade: true,
  email: true,
  phone: true,
  avatar: true,
});

export const updateUserSchema = createCoercedInsertSchema(users)
  .pick({
    name: true,
    grade: true,
    email: true,
    phone: true,
    avatar: true,
    lastLoginAt: true,
  })
  .partial();

export const insertStudentSchema = createCoercedInsertSchema(students).pick({
  userId: true,
  name: true,
  grade: true,
  email: true,
  phone: true,
});

export const insertHomeworkSubmissionSchema = createCoercedInsertSchema(homeworkSubmissions).pick({
  studentId: true,
  fileName: true,
  fileUrl: true,
  fileType: true,
  fileSize: true,
  grade: true,
  subject: true,
  status: true,
});

export const updateHomeworkSubmissionSchema = createCoercedInsertSchema(homeworkSubmissions)
  .pick({
    status: true,
    totalScore: true,
    maxScore: true,
    accuracy: true,
    gradingResult: true,
    errorMessage: true,
    gradedAt: true,
  })
  .partial();

export const insertQuestionSchema = createCoercedInsertSchema(questions).pick({
  content: true,
  options: true,
  correctAnswer: true,
  explanation: true,
  knowledgePoints: true,
  difficulty: true,
  subject: true,
  grade: true,
  questionType: true,
});

export const insertPracticeSessionSchema = createCoercedInsertSchema(practiceSessions).pick({
  studentId: true,
  subject: true,
  questionIds: true,
  userAnswers: true,
  correctCount: true,
  totalQuestions: true,
  score: true,
  accuracy: true,
  duration: true,
  endTime: true,
});

export const updatePracticeSessionSchema = createCoercedInsertSchema(practiceSessions)
  .pick({
    userAnswers: true,
    correctCount: true,
    score: true,
    accuracy: true,
    duration: true,
    endTime: true,
  })
  .partial();

export const insertKnowledgePointMasterySchema = createCoercedInsertSchema(knowledgePointMastery).pick({
  studentId: true,
  knowledgePoint: true,
  subject: true,
  grade: true,
  totalQuestions: true,
  correctQuestions: true,
  accuracy: true,
  lastPracticedAt: true,
});

export const updateKnowledgePointMasterySchema = createCoercedInsertSchema(knowledgePointMastery)
  .pick({
    totalQuestions: true,
    correctQuestions: true,
    accuracy: true,
    lastPracticedAt: true,
  })
  .partial();

export const insertLearningReportSchema = createCoercedInsertSchema(learningReports).pick({
  studentId: true,
  reportType: true,
  period: true,
  subjectScores: true,
  totalQuestions: true,
  averageAccuracy: true,
  weakKnowledgePoints: true,
  strongKnowledgePoints: true,
  studyTime: true,
  reportData: true,
});

export const insertKnowledgePointSchema = createCoercedInsertSchema(knowledgePoints).pick({
  name: true,
  parentId: true,
  level: true,
  path: true,
  subject: true,
  grade: true,
  description: true,
  isActive: true,
  sortOrder: true,
});

export const updateKnowledgePointSchema = createCoercedInsertSchema(knowledgePoints)
  .pick({
    name: true,
    description: true,
    isActive: true,
    sortOrder: true,
    updatedAt: true,
  })
  .partial();

export const insertGradingDetailSchema = createCoercedInsertSchema(gradingDetails).pick({
  submissionId: true,
  questionIndex: true,
  questionContent: true,
  userAnswer: true,
  correctAnswer: true,
  isCorrect: true,
  knowledgePoints: true,
  explanation: true,
  score: true,
  maxScore: true,
  confidence: true,
  imageUrl: true,
});

export const updateGradingDetailSchema = createCoercedInsertSchema(gradingDetails)
  .pick({
    userAnswer: true,
    correctAnswer: true,
    isCorrect: true,
    knowledgePoints: true,
    explanation: true,
    score: true,
    maxScore: true,
    confidence: true,
  })
  .partial();

// TypeScript types
export type User = typeof users.$inferSelect;
export type UserWithoutPassword = Omit<User, 'password'>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpdateUser = Partial<InsertUser>;

export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type UpdateStudent = Partial<InsertStudent>;

export type HomeworkSubmission = typeof homeworkSubmissions.$inferSelect;
export type InsertHomeworkSubmission = z.infer<typeof insertHomeworkSubmissionSchema>;
export type UpdateHomeworkSubmission = z.infer<typeof updateHomeworkSubmissionSchema>;

export type Question = typeof questions.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type UpdateQuestion = Partial<InsertQuestion>;

export type PracticeSession = typeof practiceSessions.$inferSelect;
export type InsertPracticeSession = z.infer<typeof insertPracticeSessionSchema>;
export type UpdatePracticeSession = z.infer<typeof updatePracticeSessionSchema>;

export type KnowledgePointMastery = typeof knowledgePointMastery.$inferSelect;
export type InsertKnowledgePointMastery = z.infer<typeof insertKnowledgePointMasterySchema>;
export type UpdateKnowledgePointMastery = z.infer<typeof updateKnowledgePointMasterySchema>;

export type LearningReport = typeof learningReports.$inferSelect;
export type InsertLearningReport = z.infer<typeof insertLearningReportSchema>;
export type UpdateLearningReport = Partial<InsertLearningReport>;

export type KnowledgePoint = typeof knowledgePoints.$inferSelect;
export type InsertKnowledgePoint = z.infer<typeof insertKnowledgePointSchema>;
export type UpdateKnowledgePoint = z.infer<typeof updateKnowledgePointSchema>;

export type GradingDetail = typeof gradingDetails.$inferSelect;
export type InsertGradingDetail = z.infer<typeof insertGradingDetailSchema>;
export type UpdateGradingDetail = z.infer<typeof updateGradingDetailSchema>;




