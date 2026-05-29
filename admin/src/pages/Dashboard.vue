<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6"><el-card><el-statistic title="人物总数" :value="stats.personCount" /></el-card></el-col>
      <el-col :span="6"><el-card><el-statistic title="文章总数" :value="stats.articleCount" /></el-card></el-col>
      <el-col :span="6"><el-card><el-statistic title="留言总数" :value="stats.messageCount" /></el-card></el-col>
      <el-col :span="6"><el-card><el-statistic title="今日访问" :value="0" /></el-card></el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getStats } from '../api/system';
const stats = ref({ personCount: 0, articleCount: 0, messageCount: 0 });
onMounted(async () => { try { const res: any = await getStats(); stats.value = res.data; } catch {} });
</script>
