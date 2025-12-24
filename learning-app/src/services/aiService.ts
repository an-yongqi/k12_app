import { ChatOpenAI } from "@langchain/openai";
import {
  SystemMessage,
  HumanMessage,
  BaseMessage,
  AIMessageChunk,
} from "@langchain/core/messages";

/**
 * 模型配置接口定义
 */
interface ModelConfig {
  model: string; // 必选
  thinking?: "enabled" | "disabled"; // 可选
  caching?: "enabled" | "disabled"; // 可选，是否开启缓存
  temperature?: number;
  frequency_penalty?: number;
  top_p?: number;
  max_tokens?: number;
  max_completion_tokens?: number;
}

/**
 * 调用大语言模型流式输出
 *
 * @param messages 消息列表。
 * @param config 模型配置对象
 * @returns 异步生成器，返回 BaseMessageChunk (通常是 AIMessageChunk)
 */
export async function* callLLM(
  messages: BaseMessage[],
  config: ModelConfig
): AsyncGenerator<AIMessageChunk> {
  const apiKey = process.env.COZE_WORKLOAD_IDENTITY_API_KEY;
  const baseURL = process.env.COZE_INTEGRATION_MODEL_BASE_URL;
  
  if (!baseURL || !apiKey) {
    throw new Error("Missing environment variables: COZE_INTEGRATION_BASE_URL or COZE_WORKLOAD_IDENTITY_API_KEY");
  }
  
  // **必须为 true，禁止修改**
  const streaming = true;

  // 清理配置，移除可能导致问题的参数
  const cleanConfig: any = {
    modelName: config.model || "doubao-seed-1-6-251015",
    apiKey: apiKey,
    configuration: {
      baseURL: baseURL,
    },
    streaming: streaming,
    temperature: config.temperature,
    maxTokens: config.max_tokens,
  };

  // 只添加安全配置的参数
  if (config.frequency_penalty !== undefined) {
    cleanConfig.frequencyPenalty = config.frequency_penalty;
  }
  if (config.top_p !== undefined) {
    cleanConfig.topP = config.top_p;
  }

  const llm = new ChatOpenAI(cleanConfig);

  const stream = await llm.stream(messages);

  for await (const chunk of stream) {
    yield chunk;
  }
}

/**
 * 批改作业的AI服务
 */
export class AIHomeworkGrader {
  async gradeHomework(imageUrl: string, subject: string, grade: string): Promise<{
    score: number;
    maxScore: number;
    accuracy: number;
    questions: Array<{
      id: number;
      question: string;
      studentAnswer: string;
      correctAnswer: string;
      isCorrect: boolean;
      score: number;
      totalScore: number;
      knowledgePoints: string[];
      explanation: string;
    }>;
    summary: string;
    suggestions: string[];
  }> {
    const systemPrompt = `你是一个专业的作业批改AI助手。请根据提供的作业图片，进行智能批改。

学科：${subject}
年级：${grade}

请按以下JSON格式返回批改结果：
{
  "score": 总得分,
  "maxScore": 满分,
  "accuracy": 正确率百分比,
  "questions": [
    {
      "id": 题目编号,
      "question": "题目内容",
      "studentAnswer": "学生答案",
      "correctAnswer": "正确答案",
      "isCorrect": true/false,
      "score": 得分,
      "totalScore": 本题满分,
      "knowledgePoints": ["知识点1", "知识点2"],
      "explanation": "解析说明"
    }
  ],
  "summary": "总体评价",
  "suggestions": ["建议1", "建议2", "建议3"]
}

请确保：
1. 准确识别学生答案
2. 给出详细的知识点分析
3. 提供有针对性的学习建议
4. 输出必须是有效的JSON格式`;

    const userMessage = new HumanMessage({
      content: [
        {
          type: "text",
          text: "请批改这份作业，给出详细的分析和建议。"
        },
        {
          type: "image_url",
          image_url: { url: imageUrl }
        }
      ]
    });

    const messages: BaseMessage[] = [
      new SystemMessage(systemPrompt),
      userMessage
    ];

    const config: ModelConfig = {
      model: "doubao-seed-1-6-vision-250815", // 使用支持视觉的模型
      temperature: 0.3,
      max_tokens: 2000
    };

    let fullResponse = "";
    
    try {
      for await (const chunk of callLLM(messages, config)) {
        fullResponse += chunk.content;
      }

      // 解析JSON响应
      const result = JSON.parse(fullResponse);
      return result;
    } catch (error) {
      console.error("AI批改失败:", error);
      
      // 返回默认的批改结果
      return {
        score: 0,
        maxScore: 100,
        accuracy: 0,
        questions: [],
        summary: "批改失败，请重试",
        suggestions: ["请确保图片清晰", "检查图片格式是否正确", "重新上传作业"]
      };
    }
  }

  async generatePracticeQuestions(subject: string, grade: string, weakKnowledgePoints: string[]): Promise<Array<{
    question: string;
    options: string[];
    correctAnswer: number;
    knowledgePoints: string[];
    difficulty: "easy" | "medium" | "hard";
    explanation: string;
  }>> {
    const systemPrompt = `你是一个专业的练习题生成AI助手。请根据学生薄弱的知识点，生成针对性的练习题。

学科：${subject}
年级：${grade}
薄弱知识点：${weakKnowledgePoints.join(", ")}

请生成10道练习题，按以下JSON格式返回：
{
  "questions": [
    {
      "question": "题目内容",
      "options": ["选项A", "选项B", "选项C", "选项D"],
      "correctAnswer": 正确答案索引(0-3),
      "knowledgePoints": ["相关知识点"],
      "difficulty": "easy/medium/hard",
      "explanation": "详细解析"
    }
  ]
}

要求：
1. 题目难度适中，循序渐进
2. 重点针对薄弱知识点
3. 提供详细的解析
4. 确保答案准确性
5. 输出必须是有效的JSON格式`;

    const userMessage = new HumanMessage(
      "请为这位学生生成针对性的练习题，帮助提升薄弱环节。"
    );

    const messages: BaseMessage[] = [
      new SystemMessage(systemPrompt),
      userMessage
    ];

    const config: ModelConfig = {
      model: "doubao-seed-1-6-251015",
      temperature: 0.5,
      max_tokens: 3000
    };

    let fullResponse = "";
    
    try {
      for await (const chunk of callLLM(messages, config)) {
        fullResponse += chunk.content;
      }

      const result = JSON.parse(fullResponse);
      return result.questions || [];
    } catch (error) {
      console.error("生成练习题失败:", error);
      return [];
    }
  }

  async analyzeWeakness(studentId: string, subject: string, practiceHistory: any[]): Promise<{
    weakKnowledgePoints: Array<{
      name: string;
      accuracy: number;
      totalQuestions: number;
      suggestedTopics: string[];
    }>;
    studyPlan: Array<{
      topic: string;
      priority: "high" | "medium" | "low";
      estimatedDays: number;
      resources: string[];
    }>;
  }> {
    const systemPrompt = `你是一个学习分析AI助手。请根据学生的练习历史，分析薄弱环节并制定学习计划。

学科：${subject}
练习历史：${JSON.stringify(practiceHistory, null, 2)}

请按以下JSON格式返回分析结果：
{
  "weakKnowledgePoints": [
    {
      "name": "知识点名称",
      "accuracy": 准确率百分比,
      "totalQuestions": 总题数,
      "suggestedTopics": ["建议复习的主题1", "主题2"]
    }
  ],
  "studyPlan": [
    {
      "topic": "学习主题",
      "priority": "high/medium/low",
      "estimatedDays": 预估学习天数,
      "resources": ["学习资源1", "资源2"]
    }
  ]
}

要求：
1. 基于数据准确分析薄弱环节
2. 提供可执行的学习计划
3. 推荐合适的学习资源
4. 输出必须是有效的JSON格式`;

    const userMessage = new HumanMessage(
      "请分析这位学生的学习情况，制定个性化的学习计划。"
    );

    const messages: BaseMessage[] = [
      new SystemMessage(systemPrompt),
      userMessage
    ];

    const config: ModelConfig = {
      model: "doubao-seed-1-6-251015",
      temperature: 0.3,
      max_tokens: 2000
    };

    let fullResponse = "";
    
    try {
      for await (const chunk of callLLM(messages, config)) {
        fullResponse += chunk.content;
      }

      const result = JSON.parse(fullResponse);
      return result;
    } catch (error) {
      console.error("分析薄弱环节失败:", error);
      return {
        weakKnowledgePoints: [],
        studyPlan: []
      };
    }
  }
}

/**
 * AI助手服务类
 */
export class AIAssistantService {
  async chat(params: {
    messages: BaseMessage[];
    temperature?: number;
    maxTokens?: number;
  }): Promise<{
    content: string;
    usage?: {
      promptTokens: number;
      completionTokens: number;
      totalTokens: number;
    };
  }> {
    const config: ModelConfig = {
      model: "doubao-seed-1-6-251015",
      temperature: params.temperature || 0.7,
      max_tokens: params.maxTokens || 500,
    };

    let fullResponse = "";
    
    try {
      for await (const chunk of callLLM(params.messages, config)) {
        fullResponse += chunk.content;
      }

      return {
        content: fullResponse,
        usage: {
          promptTokens: 0, // 简化处理，实际可以从SDK获取
          completionTokens: fullResponse.length,
          totalTokens: fullResponse.length
        }
      };
    } catch (error) {
      console.error("AI对话失败:", error);
      throw error;
    }
  }
}

export const aiHomeworkGrader = new AIHomeworkGrader();
export const aiService = new AIAssistantService();