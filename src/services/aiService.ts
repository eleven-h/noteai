import type { AIConfig } from '@/types/config'
import type { AIAction } from '@/types/note'

/**
 * AI 服务
 */
export class AIService {
  private config: AIConfig
  constructor(config: AIConfig) {
    this.config = config
  }

  /**
   * 生成提示词
   */
  private generatePrompt(content: string, action: AIAction): string {
    const prompts = {
      expand: `请扩展以下内容，添加更多细节和相关信息，使其更加完整和丰富：\n\n${content}`,
      rewrite: `请重写以下内容，保持原意但使用不同的表达方式，使其更加流畅和专业：\n\n${content}`,
      summarize: `请总结以下内容的核心要点，提取关键信息：\n\n${content}`,
      polish: `请润色以下内容，改进语言表达，使其更加精炼和优雅：\n\n${content}`
    }

    return prompts[action] || content
  }

  /**
   * 流式处理 AI 响应
   */
  async *streamCompletion(
    content: string,
    action: AIAction
  ): AsyncGenerator<string, void, unknown> {
    const prompt = this.generatePrompt(content, action)

    try {
      const response = await this.callAIAPI(prompt)
      
      if (!response.ok) {
        const errorText = await response.text().catch(() => response.statusText)
        console.error('AI API 响应错误:', {
          status: response.status,
          statusText: response.statusText,
          error: errorText
        })
        throw new Error(`AI API 错误: ${response.status} - ${errorText || response.statusText}`)
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error('无法读取响应流')
      }

      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (!line.trim() || line === 'data: [DONE]') continue
          
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              const text = this.extractTextFromResponse(data)
              if (text) {
                yield text
              }
            } catch (e) {
              console.error('解析 JSON 失败:', line, e)
            }
          }
        }
      }
    } catch (error) {
      console.error('AI 流式处理错误:', error)
      throw error
    }
  }

  /**
   * 调用 AI API
   */
  private async callAIAPI(prompt: string): Promise<Response> {
    const { provider, apiKey, model, baseURL } = this.config

    switch (provider) {
      case 'openai':
        return this.callOpenAI(prompt, apiKey, model, baseURL)
      case 'zhipu':
        return this.callZhipu(prompt, apiKey, model)
      case 'qwen':
        return this.callQwen(prompt, apiKey, model)
      case 'deepseek':
        return this.callDeepSeek(prompt, apiKey, model)
      default:
        throw new Error(`不支持的 AI 提供商: ${provider}`)
    }
  }

  /**
   * OpenAI API
   * 使用 Vite 代理来避免 CORS 问题
   */
  private async callOpenAI(
    prompt: string,
    apiKey: string,
    model: string,
    baseURL?: string
  ): Promise<Response> {
    const isDev = import.meta.env.DEV
    let url: string
    
    if (baseURL) {
      url = `${baseURL}/chat/completions`
    } else if (isDev) {
      url = '/api/openai/chat/completions'
    } else {
      url = 'https://api.openai.com/v1/chat/completions'
    }

    return fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        stream: true,
        temperature: 0.7
      })
    })
  }

  /**
   * 智谱 AI API
   * 智谱 AI 的 API Key 格式为 {apiKey}.{apiSecret}
   * Authorization 头直接使用完整的 API Key
   * 使用 Vite 代理来避免 CORS 问题
   */
  private async callZhipu(
    prompt: string,
    apiKey: string,
    model: string
  ): Promise<Response> {
    console.log('调用智谱 AI API:', { model, apiKeyLength: apiKey.length })
    
    // 在开发环境使用代理，生产环境直接调用
    const isDev = import.meta.env.DEV
    const url = isDev 
      ? '/api/zhipu/chat/completions'
      : 'https://open.bigmodel.cn/api/paas/v4/chat/completions'
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': apiKey
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        stream: true
      })
    })
    
    console.log('智谱 AI 响应:', {
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
      url
    })
    
    return response
  }

  /**
   * 通义千问 API
   */
  private async callQwen(
    prompt: string,
    apiKey: string,
    model: string
  ): Promise<Response> {
    return fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'X-DashScope-SSE': 'enable'
      },
      body: JSON.stringify({
        model,
        input: { messages: [{ role: 'user', content: prompt }] },
        parameters: { incremental_output: true }
      })
    })
  }

  /**
   * DeepSeek API
   * 使用 Vite 代理来避免 CORS 问题
   */
  private async callDeepSeek(
    prompt: string,
    apiKey: string,
    model: string
  ): Promise<Response> {
    const isDev = import.meta.env.DEV
    const url = isDev 
      ? '/api/deepseek/chat/completions'
      : 'https://api.deepseek.com/v1/chat/completions'
    
    return fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        stream: true
      })
    })
  }

  /**
   * 从响应中提取文本
   */
  private extractTextFromResponse(data: Record<string, unknown>): string {
    // OpenAI / DeepSeek 格式
    if (data.choices && Array.isArray(data.choices)) {
      const choice = data.choices[0] as Record<string, unknown>
      const delta = choice.delta as Record<string, unknown>
      return (delta?.content as string) || ''
    }

    // 智谱 AI 格式
    if (data.choices && Array.isArray(data.choices)) {
      const choice = data.choices[0] as Record<string, unknown>
      const delta = choice.delta as Record<string, unknown>
      return (delta?.content as string) || ''
    }

    // 通义千问格式
    if (data.output) {
      const output = data.output as Record<string, unknown>
      return (output.text as string) || ''
    }

    return ''
  }
}

/**
 * 创建 AI 服务实例
 */
export function createAIService(config: AIConfig): AIService {
  return new AIService(config)
}

