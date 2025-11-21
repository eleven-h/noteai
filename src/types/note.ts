/**
 * 笔记状态枚举
 */
export enum NoteStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED'
}

/**
 * 笔记接口定义
 */
export interface Note {
  id: string
  title: string
  content: string
  contentPlain?: string
  tags: string[]
  isFavorite: boolean
  isArchived: boolean
  status: NoteStatus
  createdAt: string
  updatedAt: string
}

/**
 * 创建笔记的参数
 */
export interface CreateNoteInput {
  title: string
  content: string
  tags?: string[]
}

/**
 * 更新笔记的参数
 */
export interface UpdateNoteInput {
  title?: string
  content?: string
  tags?: string[]
  isFavorite?: boolean
  isArchived?: boolean
  status?: NoteStatus
}

/**
 * AI 处理选项
 */
export enum AIAction {
  EXPAND = 'expand',     // 扩展内容
  REWRITE = 'rewrite',   // 重写内容
  SUMMARIZE = 'summarize', // 总结内容
  POLISH = 'polish'      // 润色内容
}

/**
 * AI 请求参数
 */
export interface AIRequest {
  content: string
  action: AIAction
  selectedText?: string
}

/**
 * AI 响应
 */
export interface AIResponse {
  content: string
  isComplete: boolean
}

