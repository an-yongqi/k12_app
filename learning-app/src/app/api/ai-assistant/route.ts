import { NextRequest } from 'next/server';
import { 
  HumanMessage, 
  SystemMessage,
  BaseMessage,
  AIMessageChunk
} from '@langchain/core/messages';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface QuestionInfo {
  question: string;
  options: string[];
  knowledgePoint: string;
  difficulty: string;
}

interface Context {
  subject: string;
  knowledgePoint: string;
  difficulty: string;
  options: string[];
}

/**
 * 调用大语言模型流式输出
 */
async function* callLLM(
  messages: BaseMessage[],
  config: {
    model: string;
    thinking?: "enabled" | "disabled";
    temperature?: number;
    max_tokens?: number;
  }
): AsyncGenerator<AIMessageChunk> {
  const apiKey = process.env.COZE_WORKLOAD_IDENTITY_API_KEY;
  const baseURL = process.env.COZE_INTEGRATION_MODEL_BASE_URL;
  
  if (!baseURL || !apiKey) {
    throw new Error("Missing environment variables for AI integration");
  }

  const { ChatOpenAI } = await import("@langchain/openai");
  
  // 必须为 true，禁止修改
  const streaming = true;

  const llm = new ChatOpenAI({
    modelName: config.model,
    apiKey: apiKey,
    configuration: {
      baseURL: baseURL,
    },
    streaming: streaming,
    temperature: config.temperature,
    maxTokens: config.max_tokens,
    // 将 thinking 等特殊参数放入 modelKwargs
    modelKwargs: {
      thinking: {
        type: config.thinking || "enabled",
      },
    },
  });

  const stream = await llm.stream(messages);

  for await (const chunk of stream) {
    yield chunk;
  }
}

export async function POST(request: NextRequest) {
  try {
    const { messages, context, question } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: 'Invalid request format' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 构建系统提示
    const systemPrompt = `你是一个${context?.subject || '数学'}学习助手。

当前题目涉及${context?.knowledgePoint || '数学概念'}

回答要求：
1. 不直接给答案，只给思路
2. 用纯文本，不用markdown
3. 100字以内，通俗易懂
4. 先给关键概念，再给步骤
5. 用简单语言，避免术语

请直接回答。`;

    // 构建LangChain消息数组
    const langchainMessages: BaseMessage[] = [
      new SystemMessage(systemPrompt),
    ];

    // 添加对话历史
    messages.forEach((msg: Message) => {
      if (msg.role === 'user') {
        langchainMessages.push(new HumanMessage(msg.content));
      } else if (msg.role === 'assistant') {
        // 对于助手消息，我们不需要重新添加，因为系统提示已经包含了上下文
        // 但可以根据需要调整
      }
    });

    // 创建流式响应
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // 使用Doubao-Seed-1.6-Thinking模型
          const llmGenerator = callLLM(langchainMessages, {
            model: "doubao-seed-1-6-thinking-250715",
            thinking: "enabled",
            temperature: 0.7,
            max_tokens: 800,
          });

          for await (const chunk of llmGenerator) {
            if (chunk.content) {
              // 发送流式数据
              const data = `data: ${JSON.stringify({
                content: chunk.content,
                type: 'content'
              })}\n\n`;
              
              controller.enqueue(new TextEncoder().encode(data));
            }
          }

          // 发送结束标记
          controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'));
          controller.close();
          
        } catch (error) {
          console.error('Streaming error:', error);
          
          // 发送错误消息
          const errorMessage = `data: ${JSON.stringify({
            content: '抱歉，AI助手出现了错误，请稍后重试。',
            type: 'error'
          })}\n\n`;
          
          controller.enqueue(new TextEncoder().encode(errorMessage));
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });

  } catch (error) {
    console.error('AI Assistant API error:', error);
    
    return new Response(JSON.stringify({ 
      error: 'AI服务暂时不可用，请稍后再试',
      details: process.env.NODE_ENV === 'development' ? String(error) : undefined
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// GET方法用于健康检查
export async function GET() {
  return Response.json({
    status: 'healthy',
    service: 'AI Assistant API',
    timestamp: new Date().toISOString()
  });
}