import { ChatOpenAI } from "@langchain/openai";
import {
  SystemMessage,
  HumanMessage,
  BaseMessage,
  AIMessageChunk,
} from "@langchain/core/messages";
import { knowledgePointManager } from "@/storage/database";

interface ModelConfig {
  model: string;
  thinking?: "enabled" | "disabled";
  caching?: "enabled" | "disabled";
  temperature?: number;
  frequency_penalty?: number;
  top_p?: number;
  max_tokens?: number;
  max_completion_tokens?: number;
}

interface GradingRequest {
  imageUrl: string;
  subject: string;
  grade: string;
  fileName?: string;
}

interface GradingResult {
  totalScore: number;
  maxScore: number;
  accuracy: number;
  questions: Array<{
    questionIndex: number;
    questionContent: string;
    userAnswer?: string;
    correctAnswer?: string;
    isCorrect: boolean;
    knowledgePoints: string[];
    explanation: string;
    score: number;
    maxScore: number;
    confidence: number;
    imageUrl: string;
  }>;
  summary: string;
  weakKnowledgePoints: string[];
  strongKnowledgePoints: string[];
  processingTime: number;
}

/**
 * 调用大语言模型流式输出
 */
async function* callLLM(
  messages: BaseMessage[],
  config: ModelConfig
): AsyncGenerator<AIMessageChunk> {
  const apiKey = process.env.COZE_WORKLOAD_IDENTITY_API_KEY;
  const baseURL = process.env.COZE_INTEGRATION_MODEL_BASE_URL;
  
  if (!baseURL || !apiKey) {
    throw new Error("Missing environment variables: COZE_INTEGRATION_MODEL_BASE_URL or COZE_WORKLOAD_IDENTITY_API_KEY");
  }

  const streaming = true;

  const llm = new ChatOpenAI({
    modelName: "doubao-seed-1-6-251015",
    apiKey: apiKey,
    configuration: {
      baseURL: baseURL,
    },
    streaming: streaming,
    temperature: config.temperature,
    frequencyPenalty: config.frequency_penalty,
    topP: config.top_p,
    maxTokens: config.max_tokens,
    modelKwargs: {
      thinking: {
        type: config.thinking,
      },
      ...(config.max_completion_tokens && {
        max_completion_tokens: config.max_completion_tokens,
      }),
    },
  });

  // 模型配置在初始化时设置，不需要后续修改

  const stream = await llm.stream(messages);

  for await (const chunk of stream) {
    yield chunk;
  }
}

/**
 * 一次性收集LLM响应的完整内容
 */
async function collectLLMResponse(messages: BaseMessage[], config: ModelConfig): Promise<string> {
  let fullContent = "";
  for await (const chunk of callLLM(messages, config)) {
    fullContent += chunk.content;
  }
  return fullContent;
}

/**
 * 获取年级和学科对应的知识点树
 */
async function getKnowledgePointsTree(subject: string, grade: string): Promise<string> {
  try {
    const knowledgeTree = await knowledgePointManager.getKnowledgePointsTree(subject, grade);
    
    const paths = knowledgeTree.fullTree.map(parent => {
      const childPaths = parent.children.map((child: any) => `${parent.name}/${child.name}`);
      return childPaths.join('\n');
    }).join('\n');

    return paths;
  } catch (error) {
    console.warn('Failed to load knowledge points:', error);
    // 返回默认的知识点结构
    return `相交线与平行线 / 相交线的概念与性质
相交线与平行线 / 对顶角、邻补角
相交线与平行线 / 垂线及其性质
相交线与平行线 / 平行线的判定
相交线与平行线 / 平行线的性质
相交线与平行线 / 平行线与角的综合应用

实数 / 有理数的回顾与扩展
实数 / 无理数的概念
实数 / 实数的分类
实数 / 数轴上的实数
实数 / 实数的大小比较
实数 / 实数的运算`;
  }
}

/**
 * 构建批改提示词
 */
function buildGradingPrompt(knowledgePointsTree: string, subject: string, grade: string): string {
  return `你是一名专业的${grade}${subject}教师，请批改学生提交的作业。

年级学科：${grade} ${subject}

知识点结构（一级知识点 / 二级知识点）：
${knowledgePointsTree}

批改要求：
1. 识别作业中的所有题目
2. 判断每个题目的对错
3. 为每个题目匹配对应的知识点（从上面的知识点结构中选择最匹配的）
4. 为错误的题目提供详细解析
5. 计算总分和准确率

输出格式要求（严格按JSON格式输出）：
{
  "totalScore": 分数,
  "maxScore": 满分,
  "accuracy": 准确率百分比,
  "questions": [
    {
      "questionIndex": 题目序号(从1开始),
      "questionContent": "题目内容描述",
      "userAnswer": "学生答案",
      "correctAnswer": "正确答案",
      "isCorrect": true/false,
      "knowledgePoints": ["知识点1", "知识点2"],
      "explanation": "题目解析",
      "score": 本题得分,
      "maxScore": 本题满分,
      "confidence": 0-100的置信度
    }
  ],
  "summary": "整体评价和建议",
  "weakKnowledgePoints": ["薄弱知识点1", "薄弱知识点2"],
  "strongKnowledgePoints": ["掌握较好的知识点1", "掌握较好的知识点2"]
}

注意事项：
- 如果无法识别题目内容，请在questionContent中说明
- 知识点必须从上面提供的知识点结构中选择
- 置信度反映批改结果的可信程度
- 请确保输出的是合法的JSON格式`;
}

/**
 * AI作业批改服务
 */
export class AIHomeworkGrader {
  /**
   * 批改作业
   */
  async gradeHomework(request: GradingRequest): Promise<GradingResult> {
    const startTime = Date.now();
    
    try {
      // 获取知识点树
      const knowledgePointsTree = await getKnowledgePointsTree(request.subject, request.grade);
      
      // 构建提示词
      const systemPrompt = buildGradingPrompt(knowledgePointsTree, request.subject, request.grade);
      
      // 构建消息
      const messages: BaseMessage[] = [
        new SystemMessage(systemPrompt),
        new HumanMessage({
          content: [
            {
              type: "text",
              text: `请批改这份${request.grade}${request.subject}作业${request.fileName ? `（文件名：${request.fileName}）` : ''}。`
            },
            {
              type: "image_url",
              image_url: { url: request.imageUrl }
            }
          ]
        })
      ];

      // 调用模型
      const config: ModelConfig = {
        model: "doubao-seed-1-6-vision-250815",
        temperature: 0.1,
        max_tokens: 4000,
        thinking: "disabled",
        caching: "disabled"
      };

      const response = await collectLLMResponse(messages, config);
      
      // 解析响应
      const gradingData = this.parseGradingResponse(response);
      
      // 计算处理时间
      const processingTime = Date.now() - startTime;
      
      return {
        ...gradingData,
        processingTime
      };
      
    } catch (error) {
      console.error('AI批改失败:', error);
      throw new Error(`AI批改失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 解析批改响应
   */
  private parseGradingResponse(response: string): Omit<GradingResult, 'processingTime' | 'imageUrl'> {
    try {
      // 尝试提取JSON
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('响应中未找到有效的JSON格式');
      }
      
      const jsonData = JSON.parse(jsonMatch[0]);
      
      // 验证必要字段
      if (!jsonData.questions || !Array.isArray(jsonData.questions)) {
        throw new Error('批改结果格式错误：缺少questions字段');
      }
      
      // 为每个题目添加图片URL
      const questions = jsonData.questions.map((q: any, index: number) => ({
        questionIndex: q.questionIndex || index + 1,
        questionContent: q.questionContent || `题目${index + 1}`,
        userAnswer: q.userAnswer || '',
        correctAnswer: q.correctAnswer || '',
        isCorrect: q.isCorrect ?? false,
        knowledgePoints: Array.isArray(q.knowledgePoints) ? q.knowledgePoints : [],
        explanation: q.explanation || '',
        score: q.score || 0,
        maxScore: q.maxScore || 100,
        confidence: q.confidence || 80,
        imageUrl: '' // 将在调用处设置
      }));
      
      return {
        totalScore: jsonData.totalScore || 0,
        maxScore: jsonData.maxScore || 100,
        accuracy: jsonData.accuracy || 0,
        questions,
        summary: jsonData.summary || '',
        weakKnowledgePoints: Array.isArray(jsonData.weakKnowledgePoints) ? jsonData.weakKnowledgePoints : [],
        strongKnowledgePoints: Array.isArray(jsonData.strongKnowledgePoints) ? jsonData.strongKnowledgePoints : []
      };
      
    } catch (error) {
      console.error('解析批改响应失败:', error);
      // 返回默认结果
      return {
        totalScore: 0,
        maxScore: 100,
        accuracy: 0,
        questions: [{
          questionIndex: 1,
          questionContent: '解析失败',
          userAnswer: '',
          correctAnswer: '',
          isCorrect: false,
          knowledgePoints: [],
          explanation: '批改响应解析失败，请重试',
          score: 0,
          maxScore: 100,
          confidence: 0,
          imageUrl: ''
        }],
        summary: '批改失败，请检查作业图片质量或重新提交',
        weakKnowledgePoints: [],
        strongKnowledgePoints: []
      };
    }
  }
}

export const aiHomeworkGrader = new AIHomeworkGrader();