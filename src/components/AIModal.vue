<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
    <div class="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[80vh] flex flex-col">
      <!-- 头部 -->
      <div class="px-6 py-4 border-b border-gray-200">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold text-gray-900">AI 助手</h2>
          <button
            @click="handleDiscard"
            class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <!-- AI 操作选择 -->
        <div class="flex gap-2">
          <button
            v-for="action in actions"
            :key="action.value"
            @click="selectedAction = action.value"
            class="btn-sm"
            :class="selectedAction === action.value ? 'btn-primary' : 'btn-ghost'"
          >
            {{ action.label }}
          </button>
        </div>
      </div>

      <!-- 内容区 -->
      <div class="flex-1 overflow-y-auto custom-scrollbar p-6">
        <!-- 原始内容 -->
        <div v-if="selectedText" class="mb-6">
          <h3 class="text-sm font-medium text-gray-700 mb-2">原始内容：</h3>
          <div class="p-4 bg-gray-50 rounded-lg text-sm text-gray-600 whitespace-pre-wrap">
            {{ selectedText }}
          </div>
        </div>
        
        <!-- AI 生成内容 -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <h3 class="text-sm font-medium text-gray-700">AI 生成内容：</h3>
            <button
              v-if="!isGenerating && !generatedContent"
              @click="handleGenerate"
              class="btn-primary btn-sm"
            >
              开始生成
            </button>
          </div>
          
          <div class="p-4 bg-blue-50 rounded-lg min-h-[200px]">
            <!-- 加载状态 -->
            <div v-if="isGenerating && !generatedContent" class="flex items-center text-blue-600">
              <svg class="animate-spin h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              AI 正在思考...
            </div>
            
            <!-- 生成的内容 -->
            <div v-else-if="generatedContent" class="text-sm text-gray-900 whitespace-pre-wrap">
              {{ generatedContent }}
              <span v-if="isGenerating" class="inline-block w-2 h-4 bg-blue-600 animate-pulse ml-1"></span>
            </div>
            
            <!-- 错误信息 -->
            <div v-else-if="error" class="text-sm text-red-600">
              <p class="font-medium mb-1">❌ 生成失败</p>
              <p>{{ error }}</p>
            </div>
            
            <!-- 空状态 -->
            <div v-else class="text-sm text-gray-400 text-center py-8">
              点击"开始生成"让 AI 帮你处理内容
            </div>
          </div>
        </div>
      </div>

      <!-- 底部操作 -->
      <div class="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
        <button
          @click="handleDiscard"
          class="btn-secondary"
        >
          丢弃
        </button>
        <button
          @click="handleAccept"
          :disabled="!generatedContent || isGenerating"
          class="btn-primary"
          :class="{ 'opacity-50 cursor-not-allowed': !generatedContent || isGenerating }"
        >
          接受
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useConfigStore } from '@/stores/configStore'
import { createAIService } from '@/services/aiService'
import { AIAction } from '@/types/note'

const props = defineProps<{
  selectedText: string
  originalContent: string
}>()

const emit = defineEmits<{
  accept: [content: string]
  discard: []
}>()

const configStore = useConfigStore()

const actions = [
  { label: '扩展', value: AIAction.EXPAND },
  { label: '重写', value: AIAction.REWRITE },
  { label: '总结', value: AIAction.SUMMARIZE },
  { label: '润色', value: AIAction.POLISH }
]

const selectedAction = ref<AIAction>(AIAction.POLISH)
const generatedContent = ref('')
const isGenerating = ref(false)
const error = ref('')

async function handleGenerate(): Promise<void> {
  if (!configStore.aiConfig) {
    error.value = '请先配置 AI 服务'
    return
  }

  generatedContent.value = ''
  error.value = ''
  isGenerating.value = true

  try {
    const aiService = createAIService(configStore.aiConfig)
    const contentToProcess = props.selectedText || props.originalContent

    for await (const chunk of aiService.streamCompletion(contentToProcess, selectedAction.value)) {
      generatedContent.value += chunk
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : '生成失败，请重试'
    console.error('AI 生成错误:', err)
  } finally {
    isGenerating.value = false
  }
}

function handleAccept(): void {
  if (generatedContent.value) {
    emit('accept', generatedContent.value)
  }
}

function handleDiscard(): void {
  emit('discard')
}
</script>

