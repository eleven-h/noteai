<template>
  <div class="h-full flex flex-col">
    <!-- 顶部导航栏 -->
    <header class="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <button
          @click="handleBack"
          class="md:hidden p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-lg font-semibold text-gray-900 truncate max-w-xs">
          {{ note?.title || '笔记详情' }}
        </h1>
      </div>
      
      <div class="flex items-center gap-2">
        <!-- AI 处理按钮 -->
        <button
          @click="handleAIProcess"
          :disabled="!hasAIConfig || isAIProcessing"
          class="btn-primary btn-sm"
          :class="{ 'opacity-50 cursor-not-allowed': !hasAIConfig || isAIProcessing }"
        >
          <span class="flex items-center">
            <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            AI 处理
          </span>
        </button>
        
        <!-- 删除按钮 -->
        <button
          @click="handleDelete"
          class="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="删除"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </header>

    <!-- 笔记编辑区 -->
    <div v-if="note" class="flex-1 overflow-y-auto custom-scrollbar bg-white">
      <div class="max-w-4xl mx-auto px-6 pt-8 pb-4">
        <!-- 标题 -->
        <input
          v-model="localTitle"
          @input="handleTitleChange"
          type="text"
          placeholder="无标题"
          class="w-full text-3xl font-bold border-none outline-none mb-4 placeholder-gray-300"
        />
        
        <!-- 元信息 -->
        <div class="flex items-center gap-4 text-sm text-gray-500 mb-3">
          <span>{{ formatDate(note.updatedAt) }}</span>
          <span>{{ countWords(note.content) }} 字</span>
        </div>
        
        <!-- 标签 -->
        <div class="flex flex-wrap gap-2 mb-6">
          <span
            v-for="tag in note.tags"
            :key="tag"
            class="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors group"
          >
            {{ tag }}
            <button
              @click="handleRemoveTag(tag)"
              class="opacity-0 group-hover:opacity-100 hover:text-blue-900 transition-opacity"
              title="删除标签"
            >
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </span>
          <button
            @click="showTagInput = true"
            class="text-xs text-gray-500 hover:text-gray-700 px-2.5 py-1 border border-dashed border-gray-300 rounded-full hover:border-gray-400 hover:bg-gray-50 transition-colors"
          >
            + 添加标签
          </button>
        </div>
        
        <!-- 添加标签输入框 -->
        <div v-if="showTagInput" class="mb-6">
          <div class="flex gap-2">
            <input
              v-model="newTag"
              @keyup.enter="handleAddTag"
              type="text"
              placeholder="输入标签名称，按回车添加"
              class="input flex-1"
              autofocus
            />
            <button
              @click="handleAddTag"
              class="btn-primary btn-sm"
            >
              添加
            </button>
            <button
              @click="showTagInput = false; newTag = ''"
              class="btn-secondary btn-sm"
            >
              取消
            </button>
          </div>
        </div>
        
        <!-- 内容编辑器 -->
        <textarea
          ref="contentEditor"
          v-model="localContent"
          @input="handleContentChange"
          @select="handleTextSelection"
          placeholder="开始写下你的想法..."
          class="w-full h-[calc(100vh-380px)] text-base leading-7 border-none outline-none resize-none placeholder-gray-300 focus:outline-none"
        />
      </div>
    </div>

    <!-- AI 悬浮框 -->
    <AIModal
      v-if="showAIModal"
      :selected-text="selectedText"
      :original-content="note?.content || ''"
      @accept="handleAcceptAI"
      @discard="handleDiscardAI"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNoteStore } from '@/stores/noteStore'
import { useConfigStore } from '@/stores/configStore'
import { formatDate } from '@/utils/date'
import { countWords, getSelectedText } from '@/utils/text'
import AIModal from '@/components/AIModal.vue'

const props = defineProps<{
  id: string
}>()

const router = useRouter()
const noteStore = useNoteStore()
const configStore = useConfigStore()

const note = computed(() => noteStore.notes.find(n => n.id === props.id))
const hasAIConfig = computed(() => !!configStore.aiConfig)

const localTitle = ref('')
const localContent = ref('')
const selectedText = ref('')
const showAIModal = ref(false)
const isAIProcessing = ref(false)
const showTagInput = ref(false)
const newTag = ref('')
const contentEditor = ref<HTMLTextAreaElement | null>(null)

let saveTimeout: ReturnType<typeof setTimeout> | null = null

// 监听笔记变化
watch(() => note.value, (newNote) => {
  if (newNote) {
    localTitle.value = newNote.title
    localContent.value = newNote.content
    noteStore.setCurrentNote(newNote.id)
  }
}, { immediate: true })

onMounted(() => {
  if (!note.value) {
    router.push('/')
  }
})

onUnmounted(() => {
  if (saveTimeout) {
    clearTimeout(saveTimeout)
  }
})

function handleBack(): void {
  router.push('/')
}

function handleTitleChange(): void {
  debounceSave()
}

function handleContentChange(): void {
  debounceSave()
}

function debounceSave(): void {
  if (saveTimeout) {
    clearTimeout(saveTimeout)
  }
  
  saveTimeout = setTimeout(() => {
    if (note.value) {
      noteStore.updateNote(note.value.id, {
        title: localTitle.value || '无标题',
        content: localContent.value
      })
    }
  }, 500)
}

function handleTextSelection(): void {
  selectedText.value = getSelectedText()
}

function handleAIProcess(): void {
  if (!hasAIConfig.value) {
    alert('请先在设置中配置 AI 服务')
    router.push('/settings')
    return
  }
  
  // 如果没有选中文本，使用全部内容
  if (!selectedText.value && contentEditor.value) {
    selectedText.value = localContent.value
  }
  
  if (!selectedText.value) {
    alert('请输入内容或选中要处理的文本')
    return
  }
  
  showAIModal.value = true
}

function handleAcceptAI(newContent: string): void {
  if (note.value) {
    // 如果有选中文本，替换选中部分；否则替换全部内容
    if (selectedText.value && selectedText.value !== localContent.value) {
      localContent.value = localContent.value.replace(selectedText.value, newContent)
    } else {
      localContent.value = newContent
    }
    
    noteStore.updateNote(note.value.id, {
      content: localContent.value
    })
  }
  
  showAIModal.value = false
  selectedText.value = ''
}

function handleDiscardAI(): void {
  showAIModal.value = false
  selectedText.value = ''
}

function handleAddTag(): void {
  if (newTag.value.trim() && note.value) {
    const tags = [...note.value.tags, newTag.value.trim()]
    noteStore.updateNote(note.value.id, { tags })
    newTag.value = ''
    showTagInput.value = false
  }
}

function handleRemoveTag(tagToRemove: string): void {
  if (note.value) {
    const tags = note.value.tags.filter(tag => tag !== tagToRemove)
    noteStore.updateNote(note.value.id, { tags })
  }
}

function handleDelete(): void {
  if (note.value && confirm('确定要删除这个笔记吗？')) {
    noteStore.deleteNote(note.value.id)
    router.push('/')
  }
}
</script>

