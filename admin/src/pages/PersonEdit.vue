<template>
  <div class="person-edit">
    <el-page-header @back="$router.back()" :content="isNew ? '新建人物' : '编辑人物'" />
    <el-card style="margin-top:16px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓名" prop="name"><el-input v-model="form.name" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Slug"><el-input v-model="form.slug" placeholder="自动生成或手动输入" /></el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="性别">
              <el-select v-model="form.gender">
                <el-option label="男" value="male" /><el-option label="女" value="female" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="职业"><el-input v-model="form.occupation" /></el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="出生地"><el-input v-model="form.birthplace" /></el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="出生日期"><el-date-picker v-model="form.birthDate" type="date" style="width:100%" /></el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="逝世日期"><el-date-picker v-model="form.deathDate" type="date" style="width:100%" /></el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="简介"><el-input v-model="form.summary" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="头像"><el-input v-model="form.avatar" placeholder="图片URL" /></el-form-item>
        <el-form-item label="Banner"><el-input v-model="form.banner" placeholder="图片URL" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio value="draft">草稿</el-radio>
            <el-radio value="published">发布</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="推荐"><el-switch v-model="form.isRecommended" /></el-form-item>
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
import { createPerson, updatePerson, getPerson } from '../api/person';

const route = useRoute();
const router = useRouter();
const isNew = ref(!route.params.id || route.params.id === 'new');
const saving = ref(false);
const form = reactive<any>({
  name: '', slug: '', gender: '', occupation: '', birthplace: '',
  birthDate: null, deathDate: null, summary: '', avatar: '', banner: '',
  status: 'draft', isRecommended: false,
  seo: { title: '', keywords: '', description: '' },
});
const rules = { name: [{ required: true, message: '请输入姓名', trigger: 'blur' }] };

onMounted(async () => {
  if (!isNew.value) {
    const res: any = await getPerson(route.params.id as string);
    Object.assign(form, res.data);
  }
});

async function handleSave() {
  saving.value = true;
  try {
    if (isNew.value) { await createPerson(form); }
    else { await updatePerson(route.params.id as string, form); }
    ElMessage.success('保存成功');
    router.back();
  } catch {}
  saving.value = false;
}
</script>
