/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AI_PROVIDER?: string
  readonly VITE_OPENAI_API_KEY?: string
  readonly VITE_OPENAI_MODEL?: string
  readonly VITE_OPENAI_BASE_URL?: string
  readonly VITE_ZHIPU_API_KEY?: string
  readonly VITE_ZHIPU_MODEL?: string
  readonly VITE_QWEN_API_KEY?: string
  readonly VITE_QWEN_MODEL?: string
  readonly VITE_DEEPSEEK_API_KEY?: string
  readonly VITE_DEEPSEEK_MODEL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

