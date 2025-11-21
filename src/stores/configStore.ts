import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { AIConfig, AIProvider } from '@/types/config'

/**
 * 配置状态管理
 */
export const useConfigStore = defineStore('config', () => {
  // 状态
  const aiConfig = ref<AIConfig | null>(null)
  const theme = ref<'light' | 'dark'>('light')

  // 方法
  function setAIConfig(config: AIConfig): void {
    aiConfig.value = config
  }

  function clearAIConfig(): void {
    aiConfig.value = null
  }

  function setTheme(newTheme: 'light' | 'dark'): void {
    theme.value = newTheme
  }

  function loadAIConfigFromEnv(): void {
    const provider = import.meta.env.VITE_AI_PROVIDER as AIProvider
    
    if (!provider) return

    let apiKey = ''
    let model = ''
    let baseURL: string | undefined

    switch (provider) {
      case 'openai':
        apiKey = import.meta.env.VITE_OPENAI_API_KEY || ''
        model = import.meta.env.VITE_OPENAI_MODEL || 'gpt-3.5-turbo'
        baseURL = import.meta.env.VITE_OPENAI_BASE_URL
        break
      case 'zhipu':
        apiKey = import.meta.env.VITE_ZHIPU_API_KEY || ''
        model = import.meta.env.VITE_ZHIPU_MODEL || 'glm-4-flash'
        break
      case 'qwen':
        apiKey = import.meta.env.VITE_QWEN_API_KEY || ''
        model = import.meta.env.VITE_QWEN_MODEL || 'qwen-turbo'
        break
      case 'deepseek':
        apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY || ''
        model = import.meta.env.VITE_DEEPSEEK_MODEL || 'deepseek-chat'
        break
    }

    if (apiKey) {
      setAIConfig({ provider, apiKey, model, baseURL })
    }
  }

  return {
    // 状态
    aiConfig,
    theme,
    // 方法
    setAIConfig,
    clearAIConfig,
    setTheme,
    loadAIConfigFromEnv
  }
}, {
  persist: {
    key: 'noteai-config',
    storage: localStorage,
    paths: ['aiConfig', 'theme']
  }
})

