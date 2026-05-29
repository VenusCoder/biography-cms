<template>
  <div class="tools-page">
    <el-card header="数据导出">
      <el-button type="primary" @click="handleExport">导出 JSON</el-button>
    </el-card>
    <el-card header="数据导入" style="margin-top:16px">
      <el-upload :before-upload="handleImport" accept=".json" :show-file-list="false">
        <el-button type="warning">选择 JSON 文件导入</el-button>
      </el-upload>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { exportData, importData } from '../api/system';

async function handleExport() {
  try {
    const res: any = await exportData();
    const blob = new Blob([JSON.stringify(res)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'biography-export.json'; a.click();
    URL.revokeObjectURL(url);
  } catch {}
}

async function handleImport(file: File) {
  const text = await file.text();
  try {
    const data = JSON.parse(text);
    await importData(data);
    ElMessage.success('导入成功');
  } catch { ElMessage.error('JSON 格式错误'); }
  return false;
}
</script>
