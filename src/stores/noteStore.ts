import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Note, CreateNoteInput, UpdateNoteInput } from '@/types/note'
import { NoteStatus } from '@/types/note'
import { generateUUID } from '@/utils/id'
import { getCurrentISOTime } from '@/utils/date'
import { extractPlainText } from '@/utils/text'

/**
 * 笔记状态管理
 */
export const useNoteStore = defineStore('note', () => {
  // 状态
  const notes = ref<Note[]>([])
  const currentNoteId = ref<string | null>(null)
  const searchQuery = ref('')

  // 计算属性
  const currentNote = computed(() => {
    return notes.value.find(note => note.id === currentNoteId.value) || null
  })

  const filteredNotes = computed(() => {
    if (!searchQuery.value) {
      return notes.value.filter(note => !note.isArchived)
    }

    const query = searchQuery.value.toLowerCase()
    return notes.value.filter(note => {
      if (note.isArchived) return false
      return (
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query) ||
        note.tags.some(tag => tag.toLowerCase().includes(query))
      )
    })
  })

  const favoriteNotes = computed(() => {
    return notes.value.filter(note => note.isFavorite && !note.isArchived)
  })

  const archivedNotes = computed(() => {
    return notes.value.filter(note => note.isArchived)
  })

  // 方法
  function createNote(input: CreateNoteInput): Note {
    const now = getCurrentISOTime()
    const note: Note = {
      id: generateUUID(),
      title: input.title || '无标题',
      content: input.content,
      contentPlain: extractPlainText(input.content),
      tags: input.tags || [],
      isFavorite: false,
      isArchived: false,
      status: NoteStatus.DRAFT,
      createdAt: now,
      updatedAt: now
    }

    notes.value.unshift(note)
    return note
  }

  function updateNote(id: string, input: UpdateNoteInput): boolean {
    const index = notes.value.findIndex(note => note.id === id)
    if (index === -1) return false

    const note = notes.value[index]
    const updatedNote: Note = {
      ...note,
      ...input,
      updatedAt: getCurrentISOTime()
    }

    if (input.content !== undefined) {
      updatedNote.contentPlain = extractPlainText(input.content)
    }

    notes.value[index] = updatedNote
    return true
  }

  function deleteNote(id: string): boolean {
    const index = notes.value.findIndex(note => note.id === id)
    if (index === -1) return false

    notes.value.splice(index, 1)
    if (currentNoteId.value === id) {
      currentNoteId.value = null
    }
    return true
  }

  function toggleFavorite(id: string): boolean {
    const note = notes.value.find(note => note.id === id)
    if (!note) return false

    return updateNote(id, { isFavorite: !note.isFavorite })
  }

  function toggleArchive(id: string): boolean {
    const note = notes.value.find(note => note.id === id)
    if (!note) return false

    return updateNote(id, { isArchived: !note.isArchived })
  }

  function setCurrentNote(id: string | null): void {
    currentNoteId.value = id
  }

  function setSearchQuery(query: string): void {
    searchQuery.value = query
  }

  // 初始化示例数据
  function initializeSampleData(): void {
    if (notes.value.length > 0) return

    const sampleNotes: CreateNoteInput[] = [
      {
        title: '欢迎使用 NoteAI',
        content: `# 欢迎使用 NoteAI！

这是一个 AI 驱动的智能笔记应用。你可以：

## 基础功能
- 📝 创建、编辑、删除笔记
- 🔍 搜索笔记内容
- ⭐ 收藏重要笔记
- 📦 归档旧笔记

## AI 功能
- 选中文本，点击「AI 处理」按钮
- 或者不选中文本，处理整篇笔记
- AI 会以流式方式生成回复
- 你可以选择接受或丢弃 AI 的建议

试试看吧！`,
        tags: ['欢迎', '教程']
      },
      {
        title: '会议记录模板',
        content: `会议时间：2025-01-20
参会人员：张三、李四、王五

讨论议题：
1. 项目进度回顾
2. 下周工作计划
3. 资源分配

行动项：
- [ ] 完成前端页面开发
- [ ] 准备演示文档
- [ ] 安排客户沟通会议`,
        tags: ['会议', '工作']
      }
    ]

    sampleNotes.forEach(input => createNote(input))
  }

  return {
    // 状态
    notes,
    currentNoteId,
    searchQuery,
    // 计算属性
    currentNote,
    filteredNotes,
    favoriteNotes,
    archivedNotes,
    // 方法
    createNote,
    updateNote,
    deleteNote,
    toggleFavorite,
    toggleArchive,
    setCurrentNote,
    setSearchQuery,
    initializeSampleData
  }
}, {
  persist: {
    key: 'noteai-notes',
    storage: localStorage,
    paths: ['notes', 'currentNoteId']
  }
})

