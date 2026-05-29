<template>
  <div class="article-edit">
    <el-page-header @back="$router.back()" :content="isNew ? '新建文章' : '编辑文章'" />
    <el-card style="margin-top:16px">
      <el-form :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="标题" prop="title"><el-input v-model="form.title" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Slug"><el-input v-model="form.slug" placeholder="自动生成或手动输入" /></el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="分类"><el-input v-model="form.category" /></el-form-item>
        <el-form-item label="封面图"><el-input v-model="form.cover" placeholder="图片URL" /></el-form-item>
        <el-form-item label="摘要"><el-input v-model="form.summary" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="正文"><el-input v-model="form.content" type="textarea" :rows="12" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio value="draft">草稿</el-radio>
            <el-radio value="published">发布</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-divider>SEO 设置</el-divider>
        <el-form-item label="SEO标题"><el-input v-model="form.seo.title" /></el-form-item>
        <el-form-item label="关键词"><el-input v-model="form.seo.keywords" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="form.seo.description" type="textarea" /></el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { createArticle, updateArticle, getArticle } from '../api/article';

const route = useRoute();
const router = useRouter();
const isNew = ref(!route.params.id || route.params.id === 'new');
const saving = ref(false);
const form = reactive<any>({
  title: '', slug: '', cover: '', summary: '', content: '', category: '',
  status: 'draft', seo: { title: '', keywords: '', description: '' },
});
const rules = { title: [{ required: true, message: '请输入标题', trigger: 'blur' }] };

onMounted(async () => {
  if (!isNew.value) {
    try { const res: any = await getArticle(route.params.id as string); Object.assign(form, res.data); } catch {}
  }
});

async function handleSave() {
  saving.value = true;
  try {
    if (isNew.value) await createArticle(form);
    else await updateArticle(route.params.id as string, form);
    ElMessage.success('保存成功');
    router.back();
  } catch {}
  saving.value = false;
}
</script>
