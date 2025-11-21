/**
 * 提取纯文本（移除 HTML 标签）
 */
export function extractPlainText(html: string): string {
  const div = document.createElement('div')
  div.innerHTML = html
  return div.textContent || div.innerText || ''
}

/**
 * 截取文本摘要
 */
export function truncateText(text: string, maxLength: number = 100): string {
  if (text.length <= maxLength) {
    return text
  }
  return text.substring(0, maxLength) + '...'
}

/**
 * 获取文本选区
 */
export function getSelectedText(): string {
  const selection = window.getSelection()
  return selection ? selection.toString().trim() : ''
}

/**
 * 计算字数
 */
export function countWords(text: string): number {
  // 移除空白字符后计算
  const plainText = text.replace(/\s+/g, '')
  return plainText.length
}

