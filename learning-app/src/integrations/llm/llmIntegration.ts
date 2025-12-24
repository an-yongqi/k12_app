import { ChatOpenAI } from "@langchain/openai";
import {
  SystemMessage,
  HumanMessage,
  BaseMessage,
  AIMessageChunk,
} from "@langchain/core/messages";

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

/**
 * 调用大语言模型流式输出
 */
export async function* callLLM(
  messages: BaseMessage[],
  config: ModelConfig
): AsyncGenerator<AIMessageChunk> {
  const apiKey = process.env.COZE_WORKLOAD_IDENTITY_API_KEY;
  const baseURL = process.env.COZE_INTEGRATION_MODEL_BASE_URL;
  
  if (!baseURL || !apiKey) {
    throw new Error("Missing environment variables: COZE_INTEGRATION_MODEL_BASE_URL or COZE_WORKLOAD_IDENTITY_API_KEY");
  }
  
  const streaming = true;

  const modelName = config.model || "doubao-seed-1-6-251015";

  const llm = new ChatOpenAI({
    modelName: modelName,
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

  const stream = await llm.stream(messages);

  for await (const chunk of stream) {
    yield chunk;
  }
}