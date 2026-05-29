<template>
  <div>
    <el-card>
      <el-form :model="form" label-width="100px" v-loading="loading">
        <el-form-item label="站点名称"><el-input v-model="form.siteName" /></el-form-item>
        <el-form-item label="Logo URL"><el-input v-model="form.logo" /></el-form-item>
        <el-form-item label="Banner URL"><el-input v-model="form.banner" /></el-form-item>
        <el-form-item label="关于我们"><el-input v-model="form.aboutUs" type="textarea" :rows="4" /></el-form-item>
        <el-form-item label="编者按"><el-input v-model="form.editorNote" type="textarea" :rows="4" /></el-form-item>
        <el-form-item label="联系方式"><el-input v-model="form.contact" type="textarea" :rows="3" /></el-form-item>
        <el-divider>全局 SEO</el-divider>
        <el-form-item label="SEO标题"><el-input v-model="form.seo.title" /></el-form-item>
        <el-form-item label="关键词"><el-input v-model="form.seo.keywords" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="form.seo.description" type="textarea" /></el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave">保存</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { getSettings, updateSettings } from '../api/system';
const loading = ref(false);
const form = reactive<any>({ siteName: '', logo: '', banner: '', aboutUs: '', editorNote: '', contact: '', seo: { title: '', keywords: '', description: '' } });

onMounted(async () => { loading.value = true; try { const res: any = await getSettings(); Object.assign(form, res.data); } catch {} loading.value = false; });
async function handleSave() { loading.value = true; try { await updateSettings(form); ElMessage.success('保存成功'); } catch {} loading.value = false; }
</script>
