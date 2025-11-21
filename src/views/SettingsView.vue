<template>
  <div class="h-full flex flex-col bg-gray-50">
    <!-- 头部 -->
    <header class="bg-white border-b border-gray-200 px-4 py-3 flex items-center">
      <button
        @click="handleBack"
        class="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors mr-2"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="text-xl font-semibold text-gray-900">设置</h1>
    </header>

    <!-- 内容区 -->
    <div class="flex-1 overflow-y-auto custom-scrollbar">
      <div class="max-w-2xl mx-auto p-6">
        <!-- AI 配置 -->
        <section class="card p-6 mb-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">AI 服务配置</h2>
          
          <div class="space-y-4">
            <!-- 服务商选择 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                AI 服务商
              </label>
              <select
                v-model="localConfig.provider"
                class="input"
              >
                <option value="">请选择</option>
                <option value="openai">OpenAI (GPT-3.5/GPT-4)</option>
                <option value="zhipu">智谱 AI (GLM-4)</option>
                <option value="qwen">阿里云通义千问</option>
                <option value="deepseek">DeepSeek</option>
              </select>
            </div>

            <!-- API Key -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                API Key
              </label>
              <input
                v-model="localConfig.apiKey"
                type="password"
                placeholder="输入你的 API Key"
                class="input"
              />
              <p class="mt-1 text-xs text-gray-500">
                API Key 将保存在浏览器本地，不会上传到服务器
              </p>
            </div>

            <!-- 模型选择 -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                模型
              </label>
              <input
                v-model="localConfig.model"
                type="text"
                :placeholder="getModelPlaceholder()"
                class="input"
              />
            </div>

            <!-- Base URL (可选) -->
            <div v-if="localConfig.provider === 'openai'">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Base URL（可选）
              </label>
              <input
                v-model="localConfig.baseURL"
                type="text"
                placeholder="https://api.openai.com/v1"
                class="input"
              />
              <p class="mt-1 text-xs text-gray-500">
                如果使用代理或第三方服务，可以自定义 API 地址
              </p>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="flex gap-3 mt-6">
            <button
              @click="handleSaveConfig"
              class="btn-primary"
              :disabled="!isConfigValid"
              :class="{ 'opacity-50 cursor-not-allowed': !isConfigValid }"
            >
              保存配置
            </button>
            <button
              v-if="configStore.aiConfig"
              @click="handleTestConfig"
              class="btn-secondary"
              :disabled="isTesting"
            >
              {{ isTesting ? '测试中...' : '测试连接' }}
            </button>
            <button
              v-if="configStore.aiConfig"
              @click="handleClearConfig"
              class="btn-ghost text-red-600 hover:bg-red-50"
            >
              清除配置
            </button>
          </div>

          <!-- 测试结果 -->
          <div v-if="testResult" class="mt-4 p-3 rounded-lg" :class="testResult.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'">
            <p class="text-sm">{{ testResult.message }}</p>
          </div>
        </section>

        <!-- 使用说明 -->
        <section class="card p-6 mb-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">使用说明</h2>
          
          <div class="space-y-4 text-sm text-gray-600">
            <div>
              <h3 class="font-medium text-gray-900 mb-2">如何获取 API Key？</h3>
              <ul class="list-disc list-inside space-y-1 ml-2">
                <li><strong>OpenAI:</strong> 访问 <a href="https://platform.openai.com/api-keys" target="_blank" class="text-primary-600 hover:underline">platform.openai.com</a></li>
                <li><strong>智谱 AI:</strong> 访问 <a href="https://open.bigmodel.cn" target="_blank" class="text-primary-600 hover:underline">open.bigmodel.cn</a></li>
                <li><strong>通义千问:</strong> 访问 <a href="https://dashscope.console.aliyun.com" target="_blank" class="text-primary-600 hover:underline">dashscope.console.aliyun.com</a></li>
                <li><strong>DeepSeek:</strong> 访问 <a href="https://platform.deepseek.com" target="_blank" class="text-primary-600 hover:underline">platform.deepseek.com</a></li>
              </ul>
            </div>

            <div>
              <h3 class="font-medium text-gray-900 mb-2">推荐使用</h3>
              <ul class="list-disc list-inside space-y-1 ml-2">
                <li>智谱 AI GLM-4-Flash：每天有免费额度，响应速度快</li>
                <li>DeepSeek：价格便宜，性价比高</li>
                <li>通义千问：国内访问稳定</li>
              </ul>
            </div>

            <div>
              <h3 class="font-medium text-gray-900 mb-2">环境变量配置</h3>
              <p>你也可以通过 <code class="px-1 py-0.5 bg-gray-100 rounded text-xs">.env.local</code> 文件配置 API Key：</p>
              <pre class="mt-2 p-3 bg-gray-100 rounded text-xs overflow-x-auto">
VITE_AI_PROVIDER=zhipu
VITE_ZHIPU_API_KEY=your-api-key
VITE_ZHIPU_MODEL=glm-4-flash
              </pre>
            </div>
          </div>
        </section>

        <!-- 关于 -->
        <section class="card p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-2">关于 NoteAI</h2>
          <p class="text-sm text-gray-600 mb-4">
            NoteAI 是一个 AI 驱动的智能笔记应用，帮助你快速记录和润色灵感。
          </p>
          <div class="text-sm text-gray-500">
            <p>版本：v0.1.0</p>
            <p>技术栈：Vue 3 + TypeScript + Tailwind CSS</p>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useConfigStore } from '@/stores/configStore'
import type { AIConfig, AIProvider } from '@/types/config'
import { createAIService } from '@/services/aiService'

const router = useRouter()
const configStore = useConfigStore()

const localConfig = ref<Partial<AIConfig>>({
  provider: undefined,
  apiKey: '',
  model: '',
  baseURL: ''
})

const isTesting = ref(false)
const testResult = ref<{ success: boolean; message: string } | null>(null)

const isConfigValid = computed(() => {
  return !!(
    localConfig.value.provider &&
    localConfig.value.apiKey &&
    localConfig.value.model
  )
})

onMounted(() => {
  if (configStore.aiConfig) {
    localConfig.value = { ...configStore.aiConfig }
  }
})

function getModelPlaceholder(): string {
  const placeholders: Record<string, string> = {
    openai: 'gpt-3.5-turbo 或 gpt-4',
    zhipu: 'glm-4-flash 或 glm-4',
    qwen: 'qwen-turbo 或 qwen-plus',
    deepseek: 'deepseek-chat'
  }
  
  return placeholders[localConfig.value.provider || ''] || '输入模型名称'
}

function handleSaveConfig(): void {
  if (!isConfigValid.value) return

  configStore.setAIConfig(localConfig.value as AIConfig)
  alert('配置已保存！')
}

async function handleTestConfig(): Promise<void> {
  if (!configStore.aiConfig) return

  isTesting.value = true
  testResult.value = null

  try {
    const aiService = createAIService(configStore.aiConfig)
    
    // 测试简单的 AI 调用
    let hasResponse = false
    for await (const chunk of aiService.streamCompletion('你好', 'polish' as any)) {
      if (chunk) {
        hasResponse = true
        break
      }
    }

    if (hasResponse) {
      testResult.value = {
        success: true,
        message: '✅ AI 服务连接成功！'
      }
    } else {
      testResult.value = {
        success: false,
        message: '❌ 未收到 AI 响应'
      }
    }
  } catch (error) {
    testResult.value = {
      success: false,
      message: `❌ 连接失败: ${error instanceof Error ? error.message : '未知错误'}`
    }
  } finally {
    isTesting.value = false
  }
}

function handleClearConfig(): void {
  if (confirm('确定要清除 AI 配置吗？')) {
    configStore.clearAIConfig()
    localConfig.value = {
      provider: undefined,
      apiKey: '',
      model: '',
      baseURL: ''
    }
    testResult.value = null
  }
}

function handleBack(): void {
  router.back()
}
</script>

