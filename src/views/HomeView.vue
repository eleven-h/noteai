<template>
  <div class="h-full flex flex-col md:flex-row">
    <!-- 侧边栏 -->
    <aside class="w-full md:w-80 border-r border-gray-200 bg-white flex flex-col">
      <!-- 头部 -->
      <header class="p-4 border-b border-gray-200">
        <div class="flex items-center justify-between mb-4">
          <h1 class="text-2xl font-bold text-gray-900">NoteAI</h1>
          <button
            @click="$router.push('/settings')"
            class="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            title="设置"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
        
        <!-- 搜索框 -->
        <div class="relative">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索笔记..."
            class="input pl-10"
          />
          <svg class="w-5 h-5 absolute left-3 top-2.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </header>

      <!-- 新建按钮 -->
      <div class="p-4">
        <button @click="handleCreateNote" class="btn-primary w-full">
          <span class="flex items-center justify-center">
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            新建笔记
          </span>
        </button>
      </div>

      <!-- 笔记列表 -->
      <div class="flex-1 overflow-y-auto custom-scrollbar">
        <NoteList />
      </div>
    </aside>

    <!-- 主内容区 -->
    <main class="flex-1 hidden md:flex items-center justify-center bg-gray-50">
      <div class="text-center text-gray-400">
        <svg class="w-24 h-24 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p class="text-xl font-medium">选择一个笔记开始编辑</p>
        <p class="text-sm mt-2">或创建一个新笔记</p>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import NoteList from '@/components/NoteList.vue'
import { useNoteStore } from '@/stores/noteStore'

const router = useRouter()
const noteStore = useNoteStore()

const searchQuery = computed({
  get: () => noteStore.searchQuery,
  set: (value: string) => noteStore.setSearchQuery(value)
})

function handleCreateNote(): void {
  const note = noteStore.createNote({
    title: '无标题',
    content: '',
    tags: []
  })
  
  noteStore.setCurrentNote(note.id)
  router.push(`/note/${note.id}`)
}
</script>

