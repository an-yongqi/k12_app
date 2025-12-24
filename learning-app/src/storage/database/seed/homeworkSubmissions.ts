import { getDb } from '../db';
import { homeworkSubmissions, students, gradingDetails, users } from '../shared/schema';
import { eq } from 'drizzle-orm';

// 假的用户数据
const sampleUsers = [
  {
    id: '550e8400-e29b-41d4-a716-446655440001',
    username: 'zhangxiaoming',
    password: 'password123', // 实际应用中应该是哈希值
    name: '张小明',
    grade: '七年级',
    email: 'zhangxiaoming@example.com',
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440002',
    username: 'lixiaohong',
    password: 'password123',
    name: '李小红',
    grade: '八年级',
    email: 'lixiaohong@example.com',
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440003',
    username: 'wangxiaogang',
    password: 'password123',
    name: '王小刚',
    grade: '九年级',
    email: 'wangxiaogang@example.com',
  },
];

// 假的学生数据
const sampleStudents = [
  {
    id: '550e8400-e29b-41d4-a716-446655440001',
    userId: '550e8400-e29b-41d4-a716-446655440001',
    name: '张小明',
    grade: '七年级',
    email: 'zhangxiaoming@example.com',
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440002',
    userId: '550e8400-e29b-41d4-a716-446655440002',
    name: '李小红',
    grade: '八年级',
    email: 'lixiaohong@example.com',
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440003',
    userId: '550e8400-e29b-41d4-a716-446655440003',
    name: '王小刚',
    grade: '九年级',
    email: 'wangxiaogang@example.com',
  },
];

// 生成随机批改结果
function generateGradingResult(score: number, totalQuestions: number, subject: string, grade: string) {
  const correctCount = Math.floor((score / 100) * totalQuestions);
  const wrongCount = totalQuestions - correctCount;
  
  // 根据学科和年级生成对应的知识点
  const getKnowledgePoints = (subject: string, grade: string) => {
    const knowledgeBase: Record<string, Record<string, Array<{ name: string; correct: number; total: number }>>> = {
      '数学': {
        '七年级': [
          { name: '相交线与平行线', correct: 0, total: 0 },
          { name: '实数', correct: 0, total: 0 },
          { name: '一元一次不等式组', correct: 0, total: 0 },
          { name: '平面直角坐标系', correct: 0, total: 0 },
          { name: '二元一次方程组', correct: 0, total: 0 },
          { name: '数据的收集、整理与描述', correct: 0, total: 0 }
        ],
        '八年级': [
          { name: '一次函数', correct: 0, total: 0 },
          { name: '全等三角形', correct: 0, total: 0 },
          { name: '轴对称', correct: 0, total: 0 },
          { name: '整式的乘除与因式分解', correct: 0, total: 0 },
          { name: '分式', correct: 0, total: 0 }
        ],
        '九年级': [
          { name: '一元二次方程', correct: 0, total: 0 },
          { name: '二次函数', correct: 0, total: 0 },
          { name: '圆', correct: 0, total: 0 },
          { name: '概率初步', correct: 0, total: 0 },
          { name: '相似三角形', correct: 0, total: 0 }
        ]
      },
      '语文': {
        '七年级': [
          { name: '现代文阅读', correct: 0, total: 0 },
          { name: '文言文阅读', correct: 0, total: 0 },
          { name: '古诗词鉴赏', correct: 0, total: 0 },
          { name: '作文写作', correct: 0, total: 0 }
        ],
        '八年级': [
          { name: '记叙文阅读', correct: 0, total: 0 },
          { name: '说明文阅读', correct: 0, total: 0 },
          { name: '议论文阅读', correct: 0, total: 0 },
          { name: '文学常识', correct: 0, total: 0 }
        ],
        '九年级': [
          { name: '散文阅读', correct: 0, total: 0 },
          { name: '小说阅读', correct: 0, total: 0 },
          { name: '综合性学习', correct: 0, total: 0 },
          { name: '名著阅读', correct: 0, total: 0 }
        ]
      },
      '英语': {
        '七年级': [
          { name: '词汇', correct: 0, total: 0 },
          { name: '语法', correct: 0, total: 0 },
          { name: '阅读理解', correct: 0, total: 0 },
          { name: '完形填空', correct: 0, total: 0 }
        ],
        '八年级': [
          { name: '时态', correct: 0, total: 0 },
          { name: '从句', correct: 0, total: 0 },
          { name: '写作', correct: 0, total: 0 },
          { name: '听力', correct: 0, total: 0 }
        ],
        '九年级': [
          { name: '综合语法', correct: 0, total: 0 },
          { name: '阅读技巧', correct: 0, total: 0 },
          { name: '书面表达', correct: 0, total: 0 },
          { name: '口语交际', correct: 0, total: 0 }
        ]
      },
      '物理': {
        '八年级': [
          { name: '力学', correct: 0, total: 0 },
          { name: '声学', correct: 0, total: 0 },
          { name: '光学', correct: 0, total: 0 },
          { name: '热学', correct: 0, total: 0 }
        ],
        '九年级': [
          { name: '电学', correct: 0, total: 0 },
          { name: '磁学', correct: 0, total: 0 },
          { name: '能量', correct: 0, total: 0 },
          { name: '原子物理', correct: 0, total: 0 }
        ]
      },
      '化学': {
        '九年级': [
          { name: '化学基础', correct: 0, total: 0 },
          { name: '化学方程式', correct: 0, total: 0 },
          { name: '酸碱盐', correct: 0, total: 0 },
          { name: '化学实验', correct: 0, total: 0 }
        ]
      },
      '生物': {
        '七年级': [
          { name: '细胞与分子', correct: 0, total: 0 },
          { name: '生物体的结构', correct: 0, total: 0 },
          { name: '生物与环境', correct: 0, total: 0 }
        ],
        '八年级': [
          { name: '生物的遗传', correct: 0, total: 0 },
          { name: '生物的进化', correct: 0, total: 0 },
          { name: '人体生理', correct: 0, total: 0 }
        ]
      },
      '历史': {
        '七年级': [
          { name: '中国古代史', correct: 0, total: 0 },
          { name: '中国近代史', correct: 0, total: 0 }
        ],
        '八年级': [
          { name: '世界古代史', correct: 0, total: 0 },
          { name: '世界近代史', correct: 0, total: 0 }
        ],
        '九年级': [
          { name: '世界现代史', correct: 0, total: 0 },
          { name: '历史专题', correct: 0, total: 0 }
        ]
      },
      '地理': {
        '七年级': [
          { name: '地球与地图', correct: 0, total: 0 },
          { name: '世界地理', correct: 0, total: 0 }
        ],
        '八年级': [
          { name: '中国地理', correct: 0, total: 0 },
          { name: '人文地理', correct: 0, total: 0 }
        ]
      },
      '政治': {
        '七年级': [
          { name: '个人成长', correct: 0, total: 0 },
          { name: '法律基础', correct: 0, total: 0 }
        ],
        '八年级': [
          { name: '社会责任', correct: 0, total: 0 },
          { name: '国家制度', correct: 0, total: 0 }
        ],
        '九年级': [
          { name: '经济建设', correct: 0, total: 0 },
          { name: '国际关系', correct: 0, total: 0 }
        ]
      }
    };
    
    const subjectKnowledge = knowledgeBase[subject] || knowledgeBase['数学'];
    const gradeKnowledge = subjectKnowledge[grade] || subjectKnowledge['七年级'];
    
    // 随机分配题目到各个知识点
    const totalKnowledgePoints = gradeKnowledge.length;
    const questionsPerPoint = Math.max(1, Math.floor(totalQuestions / totalKnowledgePoints));
    
    return gradeKnowledge.map((kp, index) => {
      const questionTotal = Math.min(questionsPerPoint, totalQuestions - index * questionsPerPoint);
      const questionCorrect = Math.floor((score / 100) * questionTotal * (0.8 + Math.random() * 0.4)); // 添加一些随机性
      
      return {
        name: kp.name,
        correct: Math.max(0, Math.min(questionCorrect, questionTotal)),
        total: Math.max(1, questionTotal)
      };
    }).filter(kp => kp.total > 0);
  };
  
  const knowledgePoints = getKnowledgePoints(subject, grade);
  
  // 个性化建议
  const getPersonalizedSuggestions = (score: number, subject: string, knowledgePoints: any[]) => {
    if (score >= 90) {
      return ['继续保持优秀状态', '可以挑战更高难度的题目'];
    } else if (score >= 80) {
      return ['总体表现良好', '注意错题的整理和分析'];
    } else if (score >= 60) {
      const weakPoints = knowledgePoints
        .filter(kp => kp.correct / kp.total < 0.6)
        .map(kp => kp.name)
        .slice(0, 2);
      return ['基础需要加强', `重点复习：${weakPoints.join('、')}`];
    } else {
      const weakPoints = knowledgePoints
        .filter(kp => kp.correct / kp.total < 0.4)
        .map(kp => kp.name)
        .slice(0, 3);
      return ['从基础知识点开始', '建议寻求老师帮助', `重点学习：${weakPoints.join('、')}`];
    }
  };
  
  return {
    summary: {
      totalQuestions,
      correctCount,
      wrongCount,
      score,
      accuracy: Math.round((correctCount / totalQuestions) * 100),
    },
    knowledgePoints,
    suggestions: getPersonalizedSuggestions(score, subject, knowledgePoints),
    learningInsights: {
      strengths: knowledgePoints
        .filter(kp => kp.correct / kp.total >= 0.8)
        .map(kp => kp.name),
      weaknesses: knowledgePoints
        .filter(kp => kp.correct / kp.total < 0.6)
        .map(kp => kp.name),
      improvementPlan: knowledgePoints
        .filter(kp => kp.correct / kp.total >= 0.4 && kp.correct / kp.total < 0.8)
        .map(kp => kp.name)
    }
  };
}

// 生成题目详情
function generateGradingDetails(submissionId: string, totalQuestions: number, score: number, subject: string, grade: string) {
  const details = [];
  const correctCount = Math.floor((score / 100) * totalQuestions);
  
  // 题目模板
  const questionTemplates = {
    '数学': {
      '七年级': [
        { type: '选择题', template: '已知两条直线相交，若∠1 = 35°，则∠2的对顶角为（　　）' },
        { type: '填空题', template: '在数轴上，点A表示的数是-3，点B表示的数是2，则AB的距离为______' },
        { type: '计算题', template: '计算：(-2)³ + 3 × (-4) - 1' },
        { type: '解答题', template: '解方程组：{x + y = 7, x - y = 1}' },
        { type: '应用题', template: '某商店将一件商品按成本价提高40%后标价，元旦期间，又以8折优惠出售，售价为224元，该商品的成本价是多少元？' }
      ],
      '八年级': [
        { type: '选择题', template: '若点A(2，y)在函数y = 2x-1的图像上，则点A的坐标为（　　）' },
        { type: '填空题', template: '因式分解：x² - 4x + 4 = ______' },
        { type: '计算题', template: '化简：(a+2)² - a(a-3)' },
        { type: '证明题', template: '已知：△ABC中，∠C = 90°，AC = BC，求证：∠A = ∠B = 45°' },
        { type: '函数题', template: '已知一次函数y = kx + b的图像经过点A(0，2)和B(1，0)，求这个函数的解析式' }
      ],
      '九年级': [
        { type: '选择题', template: '方程x² - 6x + 9 = 0的根的情况是（　　）' },
        { type: '填空题', template: '二次函数y = x² - 4x + 3的顶点坐标为______' },
        { type: '计算题', template: '解方程：x² - 5x + 6 = 0' },
        { type: '几何题', template: '在⊙O中，弦AB = 8cm，圆心O到AB的距离为3cm，求⊙O的半径' },
        { type: '综合题', template: '如图，抛物线y = ax² + bx + c与x轴交于A(-1，0)、B(3，0)两点，与y轴交于点C(0，3)，求抛物线的解析式' }
      ]
    },
    '语文': {
      '七年级': [
        { type: '选择题', template: '下列加点字注音完全正确的一项是（　　）' },
        { type: '填空题', template: '《论语》中孔子关于学习方法的论述："______，可以为师矣"' },
        { type: '翻译题', template: '翻译句子：学而时习之，不亦说乎？' },
        { type: '阅读理解', template: '阅读《春》选段，回答问题：作者是如何描写春雨的特点的？' },
        { type: '作文题', template: '以"我的老师"为题，写一篇600字的记叙文' }
      ]
    },
    '英语': {
      '七年级': [
        { type: '选择题', template: '—______ do you go to school? —At 7:30 AM.' },
        { type: '填空题', template: 'My sister ______ (like) playing the piano.' },
        { type: '改错题', template: '找出并改正错误：He go to school by bus every day.' },
        { type: '阅读理解', template: 'Read the passage and answer: What does Tom do after school?' },
        { type: '写作题', template: 'Write a short passage about your daily routine (50 words).' }
      ]
    }
  };
  
  // 获取对应学科的题目模板
  const getSubjectTemplates = (subject: string, grade: string) => {
    const questionTemplates: Record<string, Record<string, Array<{ type: string; template: string }>>> = {
      '数学': {
        '七年级': [
          { type: '选择题', template: '已知两条直线相交，若∠1 = 35°，则∠2的对顶角为（　　）' },
          { type: '填空题', template: '在数轴上，点A表示的数是-3，点B表示的数是2，则AB的距离为______' },
          { type: '计算题', template: '计算：(-2)³ + 3 × (-4) - 1' },
          { type: '解答题', template: '解方程组：{x + y = 7, x - y = 1}' },
          { type: '应用题', template: '某商店将一件商品按成本价提高40%后标价，元旦期间，又以8折优惠出售，售价为224元，该商品的成本价是多少元？' }
        ],
        '八年级': [
          { type: '选择题', template: '若点A(2，y)在函数y = 2x-1的图像上，则点A的坐标为（　　）' },
          { type: '填空题', template: '因式分解：x² - 4x + 4 = ______' },
          { type: '计算题', template: '化简：(a+2)² - a(a-3)' },
          { type: '证明题', template: '已知：△ABC中，∠C = 90°，AC = BC，求证：∠A = ∠B = 45°' },
          { type: '函数题', template: '已知一次函数y = kx + b的图像经过点A(0，2)和B(1，0)，求这个函数的解析式' }
        ],
        '九年级': [
          { type: '选择题', template: '方程x² - 6x + 9 = 0的根的情况是（　　）' },
          { type: '填空题', template: '二次函数y = x² - 4x + 3的顶点坐标为______' },
          { type: '计算题', template: '解方程：x² - 5x + 6 = 0' },
          { type: '几何题', template: '在⊙O中，弦AB = 8cm，圆心O到AB的距离为3cm，求⊙O的半径' },
          { type: '综合题', template: '如图，抛物线y = ax² + bx + c与x轴交于A(-1，0)、B(3，0)两点，与y轴交于点C(0，3)，求抛物线的解析式' }
        ]
      },
      '语文': {
        '七年级': [
          { type: '选择题', template: '下列加点字注音完全正确的一项是（　　）' },
          { type: '填空题', template: '《论语》中孔子关于学习方法的论述："______，可以为师矣"' },
          { type: '翻译题', template: '翻译句子：学而时习之，不亦说乎？' },
          { type: '阅读理解', template: '阅读《春》选段，回答问题：作者是如何描写春雨的特点的？' },
          { type: '作文题', template: '以"我的老师"为题，写一篇600字的记叙文' }
        ]
      },
      '英语': {
        '七年级': [
          { type: '选择题', template: '—______ do you go to school? —At 7:30 AM.' },
          { type: '填空题', template: 'My sister ______ (like) playing the piano.' },
          { type: '改错题', template: '找出并改正错误：He go to school by bus every day.' },
          { type: '阅读理解', template: 'Read the passage and answer: What does Tom do after school?' },
          { type: '写作题', template: 'Write a short passage about your daily routine (50 words).' }
        ]
      }
    };
    
    const templates = questionTemplates[subject];
    if (!templates) return questionTemplates['数学']['七年级']; // 默认使用数学七年级
    
    const gradeTemplates = templates[grade];
    if (!gradeTemplates) return Object.values(templates)[0]; // 默认使用第一个年级
    
    return gradeTemplates;
  };
  
  const templates = getSubjectTemplates(subject, grade);
  
  for (let i = 1; i <= totalQuestions; i++) {
    const isCorrect = i <= correctCount;
    const template = templates[i % templates.length];
    
    details.push({
      id: `${submissionId}-${i}`,
      submissionId,
      questionIndex: i,
      questionContent: `第${i}题（${template.type}）：${template.template}`,
      userAnswer: isCorrect ? '正确答案' : '错误答案',
      correctAnswer: '正确答案',
      isCorrect,
      knowledgePoints: [`${subject}基础`],
      explanation: `这是第${i}题的详细解析。解题思路：首先理解题意，然后运用相关知识点进行分析，最后得出结论。关键步骤如下...\n1. 理解题目的基本要求\n2. 运用相关知识点\n3. 逐步推导得出答案`,
      score: isCorrect ? Math.ceil(100 / totalQuestions) : 0,
      maxScore: Math.ceil(100 / totalQuestions),
      confidence: 85 + Math.floor(Math.random() * 15),
      questionType: template.type,
      difficulty: i <= totalQuestions * 0.3 ? 'easy' : i <= totalQuestions * 0.7 ? 'medium' : 'hard'
    });
  }
  
  return details;
}

// 假的作业提交数据
const sampleSubmissions = [
  // 成功批改的记录
  {
    id: 'sub001',
    studentId: '550e8400-e29b-41d4-a716-446655440001',
    fileName: '数学作业1.pdf',
    fileUrl: '/uploads/homework/sub001.pdf',
    fileType: 'application/pdf',
    fileSize: 1024576,
    grade: '七年级',
    subject: '数学',
    status: 'completed',
    totalScore: 85,
    maxScore: 100,
    accuracy: 85,
    submittedAt: new Date('2024-06-15T10:30:00Z'),
    gradedAt: new Date('2024-06-15T10:35:00Z'),
  },
  {
    id: 'sub002',
    studentId: '550e8400-e29b-41d4-a716-446655440002',
    fileName: '英语作业.png',
    fileUrl: '/uploads/homework/sub002.png',
    fileType: 'image/png',
    fileSize: 2048576,
    grade: '八年级',
    subject: '英语',
    status: 'completed',
    totalScore: 92,
    maxScore: 100,
    accuracy: 92,
    submittedAt: new Date('2024-06-14T14:20:00Z'),
    gradedAt: new Date('2024-06-14T14:25:00Z'),
  },
  {
    id: 'sub003',
    studentId: '550e8400-e29b-41d4-a716-446655440003',
    fileName: '物理作业.pdf',
    fileUrl: '/uploads/homework/sub003.pdf',
    fileType: 'application/pdf',
    fileSize: 1536789,
    grade: '九年级',
    subject: '物理',
    status: 'completed',
    totalScore: 78,
    maxScore: 100,
    accuracy: 78,
    submittedAt: new Date('2024-06-13T16:45:00Z'),
    gradedAt: new Date('2024-06-13T16:50:00Z'),
  },
  {
    id: 'sub004',
    studentId: '550e8400-e29b-41d4-a716-446655440001',
    fileName: '化学作业.jpg',
    fileUrl: '/uploads/homework/sub004.jpg',
    fileType: 'image/jpeg',
    fileSize: 3072456,
    grade: '七年级',
    subject: '化学',
    status: 'completed',
    totalScore: 88,
    maxScore: 100,
    accuracy: 88,
    submittedAt: new Date('2024-06-12T09:15:00Z'),
    gradedAt: new Date('2024-06-12T09:20:00Z'),
  },
  {
    id: 'sub005',
    studentId: '550e8400-e29b-41d4-a716-446655440002',
    fileName: '历史作业.pdf',
    fileUrl: '/uploads/homework/sub005.pdf',
    fileType: 'application/pdf',
    fileSize: 892456,
    grade: '八年级',
    subject: '历史',
    status: 'completed',
    totalScore: 95,
    maxScore: 100,
    accuracy: 95,
    submittedAt: new Date('2024-06-11T11:30:00Z'),
    gradedAt: new Date('2024-06-11T11:35:00Z'),
  },
  
  // 批改中的记录
  {
    id: 'sub006',
    studentId: '550e8400-e29b-41d4-a716-446655440003',
    fileName: '生物作业.png',
    fileUrl: '/uploads/homework/sub006.png',
    fileType: 'image/png',
    fileSize: 1824567,
    grade: '九年级',
    subject: '生物',
    status: 'grading',
    totalScore: null,
    maxScore: null,
    accuracy: null,
    submittedAt: new Date('2024-06-15T15:20:00Z'),
    gradedAt: null,
  },
  {
    id: 'sub007',
    studentId: '550e8400-e29b-41d4-a716-446655440001',
    fileName: '地理作业.pdf',
    fileUrl: '/uploads/homework/sub007.pdf',
    fileType: 'application/pdf',
    fileSize: 1234567,
    grade: '七年级',
    subject: '地理',
    status: 'grading',
    totalScore: null,
    maxScore: null,
    accuracy: null,
    submittedAt: new Date('2024-06-15T16:45:00Z'),
    gradedAt: null,
  },
  
  // 失败的记录
  {
    id: 'sub008',
    studentId: '550e8400-e29b-41d4-a716-446655440002',
    fileName: '政治作业.jpg',
    fileUrl: '/uploads/homework/sub008.jpg',
    fileType: 'image/jpeg',
    fileSize: 2567890,
    grade: '八年级',
    subject: '政治',
    status: 'failed',
    totalScore: null,
    maxScore: null,
    accuracy: null,
    errorMessage: '文件格式不支持或文件损坏',
    submittedAt: new Date('2024-06-14T17:30:00Z'),
    gradedAt: null,
  },
  {
    id: 'sub009',
    studentId: '550e8400-e29b-41d4-a716-446655440003',
    fileName: '语文作业.pdf',
    fileUrl: '/uploads/homework/sub009.pdf',
    fileType: 'application/pdf',
    fileSize: 3456789,
    grade: '九年级',
    subject: '语文',
    status: 'failed',
    totalScore: null,
    maxScore: null,
    accuracy: null,
    errorMessage: 'AI批改服务暂时不可用，请稍后重试',
    submittedAt: new Date('2024-06-13T18:15:00Z'),
    gradedAt: null,
  },
  
  // 更多成功记录
  {
    id: 'sub010',
    studentId: '550e8400-e29b-41d4-a716-446655440001',
    fileName: '数学练习册.pdf',
    fileUrl: '/uploads/homework/sub010.pdf',
    fileType: 'application/pdf',
    fileSize: 2234567,
    grade: '七年级',
    subject: '数学',
    status: 'completed',
    totalScore: 76,
    maxScore: 100,
    accuracy: 76,
    submittedAt: new Date('2024-06-10T08:45:00Z'),
    gradedAt: new Date('2024-06-10T08:50:00Z'),
  },
  {
    id: 'sub011',
    studentId: '550e8400-e29b-41d4-a716-446655440002',
    fileName: '英语听力练习.png',
    fileUrl: '/uploads/homework/sub011.png',
    fileType: 'image/png',
    fileSize: 1678901,
    grade: '八年级',
    subject: '英语',
    status: 'completed',
    totalScore: 89,
    maxScore: 100,
    accuracy: 89,
    submittedAt: new Date('2024-06-09T13:20:00Z'),
    gradedAt: new Date('2024-06-09T13:25:00Z'),
  },
  {
    id: 'sub012',
    studentId: '550e8400-e29b-41d4-a716-446655440003',
    fileName: '物理实验报告.pdf',
    fileUrl: '/uploads/homework/sub012.pdf',
    fileType: 'application/pdf',
    fileSize: 1987654,
    grade: '九年级',
    subject: '物理',
    status: 'completed',
    totalScore: 94,
    maxScore: 100,
    accuracy: 94,
    submittedAt: new Date('2024-06-08T15:10:00Z'),
    gradedAt: new Date('2024-06-08T15:15:00Z'),
  },
];

export async function initializeHomeworkSubmissions() {
  try {
    console.log('开始初始化作业提交数据...');
    
    const db = await getDb();
    
    // 首先检查是否已经有用户数据，如果没有则创建
    for (const user of sampleUsers) {
      const existingUser = await db.select()
        .from(users)
        .where(eq(users.id, user.id))
        .limit(1);
      
      if (existingUser.length === 0) {
        await db.insert(users).values(user);
        console.log(`创建用户: ${user.name}`);
      }
    }
    
    // 检查是否已经有学生数据，如果没有则创建
    for (const student of sampleStudents) {
      const existingStudent = await db.select()
        .from(students)
        .where(eq(students.id, student.id))
        .limit(1);
      
      if (existingStudent.length === 0) {
        await db.insert(students).values(student);
        console.log(`创建学生: ${student.name}`);
      }
    }
    
    // 检查是否已经有作业提交数据，如果有则清空
    const existingSubmissions = await db.select().from(homeworkSubmissions);
    if (existingSubmissions.length > 0) {
      console.log('清空现有作业提交数据...');
      await db.delete(homeworkSubmissions);
      // 清空批改详情数据（如果表存在）
      try {
        await db.delete(gradingDetails);
        console.log('清空批改详情数据...');
      } catch (error) {
        console.log('批改详情表不存在，跳过清空...');
      }
    }
    
    // 插入作业提交数据
    for (const submission of sampleSubmissions) {
      // 如果是已完成状态，生成批改结果
      let gradingResult = null;
      if (submission.status === 'completed' && submission.totalScore !== null) {
        gradingResult = generateGradingResult(
          submission.totalScore, 
          10, 
          submission.subject, 
          submission.grade
        );
      }
      
      const submissionData = {
        ...submission,
        gradingResult,
      };
      
      await db.insert(homeworkSubmissions).values(submissionData);
      console.log(`创建作业提交: ${submission.fileName} (${submission.status})`);
      
      // 如果是已完成状态，创建对应的批改详情（如果表存在）
      if (submission.status === 'completed' && submission.totalScore !== null) {
        try {
          const details = generateGradingDetails(
            submission.id, 
            10, 
            submission.totalScore,
            submission.subject,
            submission.grade
          );
          for (const detail of details) {
            await db.insert(gradingDetails).values(detail);
          }
          console.log(`创建批改详情: ${submission.fileName} - 10道题目`);
        } catch (error) {
          console.log(`批改详情表不存在，跳过 ${submission.fileName} 的详情插入`);
        }
      }
    }
    
    console.log('作业提交数据初始化完成！');
    
  } catch (error) {
    console.error('初始化作业提交数据失败:', error);
    throw error;
  }
}