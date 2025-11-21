/**
 * AI 服务商类型
 */
export type AIProvider = 'openai' | 'zhipu' | 'qwen' | 'deepseek'

/**
 * AI 配置接口
 */
export interface AIConfig {
  provider: AIProvider
  apiKey: string
  model: string
  baseURL?: string
}

/**
 * 应用配置
 */
export interface AppConfig {
  ai: AIConfig
  theme: 'light' | 'dark'
}

