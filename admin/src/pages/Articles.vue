<template>
  <div>
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索..." style="width:200px" clearable @input="fetchList" />
      <el-select v-model="filterStatus" placeholder="状态" clearable @change="fetchList">
        <el-option label="已发布" value="published" /><el-option label="草稿" value="draft" />
      </el-select>
      <el-button type="primary" @click="$router.push('/articles/new')">新建文章</el-button>
    </div>
    <el-table :data="list" border stripe v-loading="loading">
      <el-table-column prop="title" label="标题" />
      <el-table-column prop="category" label="分类" width="100" />
      <el-table-column label="状态" width="80"><template #default="{row}"><el-tag :type="row.status==='published'?'success':'warning'" size="small">{{ row.status === 'published' ? '已发布' : '草稿' }}</el-tag></template></el-table-column>
      <el-table-column label="操作" width="200"><template #default="{row}"><el-button size="small" @click="$router.push(`/articles/edit/${row._id}`)">编辑</el-button><el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button></template></el-table-column>
    </el-table>
    <el-pagination :total="total" :page-size="10" :current-page="page" @current-change="(p:number)=>{page=p;fetchList();}" layout="total,prev,pager,next" style="margin-top:16px" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getArticles, deleteArticle } from '../api/article';
const list = ref([]); const total = ref(0); const page = ref(1); const keyword = ref('');
const filterStatus = ref(''); const loading = ref(false);

async function fetchList() {
  loading.value = true;
  try { const res: any = await getArticles({ page: page.value, keyword: keyword.value, status: filterStatus.value }); list.value = res.data.list; total.value = res.data.total; } catch {}
  loading.value = false;
}
async function handleDelete(row: any) {
  try { await ElMessageBox.confirm('确定删除？','确认',{type:'warning'}); await deleteArticle(row._id); ElMessage.success('已删除'); fetchList(); } catch {}
}
onMounted(fetchList);
</script>
<style scoped>.toolbar{display:flex;gap:12px;margin-bottom:16px;align-items:center}</style>
