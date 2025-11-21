<template>
  <div class="h-full">
    <RouterView />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import { useNoteStore } from '@/stores/noteStore'
import { useConfigStore } from '@/stores/configStore'

const noteStore = useNoteStore()
const configStore = useConfigStore()

onMounted(() => {
  // 初始化示例数据
  noteStore.initializeSampleData()
  
  // 从环境变量加载 AI 配置
  configStore.loadAIConfigFromEnv()
})
</script>

