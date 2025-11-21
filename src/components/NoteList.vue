<template>
  <div class="space-y-1 p-2">
    <div
      v-if="filteredNotes.length === 0"
      class="text-center py-8 text-gray-400"
    >
      <p>暂无笔记</p>
    </div>
    
    <div
      v-for="note in filteredNotes"
      :key="note.id"
      @click="handleSelectNote(note.id)"
      class="card p-4 cursor-pointer transition-all hover:shadow-md"
      :class="{ 'ring-2 ring-primary-500': currentNoteId === note.id }"
    >
      <div class="flex items-start justify-between mb-2">
        <h3 class="font-semibold text-gray-900 line-clamp-1">
          {{ note.title }}
        </h3>
        <button
          @click.stop="toggleFavorite(note.id)"
          class="flex-shrink-0 text-gray-400 hover:text-yellow-500 transition-colors"
        >
          <svg
            class="w-5 h-5"
            :class="{ 'fill-yellow-500 text-yellow-500': note.isFavorite }"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
          </svg>
        </button>
      </div>
      
      <p class="text-sm text-gray-600 line-clamp-2 mb-2">
        {{ note.contentPlain || '空白笔记' }}
      </p>
      
      <div class="flex items-center justify-between text-xs text-gray-500">
        <span>{{ formatDate(note.updatedAt) }}</span>
        <div class="flex gap-1">
          <span v-for="tag in note.tags.slice(0, 2)" :key="tag" class="tag">
            {{ tag }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useNoteStore } from '@/stores/noteStore'
import { formatDate } from '@/utils/date'

const router = useRouter()
const noteStore = useNoteStore()

const filteredNotes = computed(() => noteStore.filteredNotes)
const currentNoteId = computed(() => noteStore.currentNoteId)

function handleSelectNote(id: string): void {
  noteStore.setCurrentNote(id)
  router.push(`/note/${id}`)
}

function toggleFavorite(id: string): void {
  noteStore.toggleFavorite(id)
}
</script>

