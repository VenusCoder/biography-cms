<template>
  <div class="persons-page">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索人物..." style="width:240px" clearable @input="fetchList" />
      <el-select v-model="filterStatus" placeholder="状态" clearable style="width:120px" @change="fetchList">
        <el-option label="已发布" value="published" />
        <el-option label="草稿" value="draft" />
      </el-select>
      <el-button type="primary" @click="openEdit()">新建人物</el-button>
    </div>
    <el-table :data="list" border stripe v-loading="loading">
      <el-table-column prop="name" label="姓名" width="140" />
      <el-table-column prop="slug" label="Slug" width="160" />
      <el-table-column prop="occupation" label="职业" width="120" />
      <el-table-column label="推荐" width="80">
        <template #default="{ row }"><el-tag :type="row.isRecommended ? 'danger' : 'info'" size="small">{{ row.isRecommended ? '推荐' : '否' }}</el-tag></template>
      </el-table-column>
      <el-table-column label="状态" width="80">
        <template #default="{ row }"><el-tag :type="row.status === 'published' ? 'success' : 'warning'" size="small">{{ row.status === 'published' ? '已发布' : '草稿' }}</el-tag></template>
      </el-table-column>
      <el-table-column label="操作" min-width="280">
        <template #default="{ row }">
          <el-button size="small" @click="openEdit(row)">编辑</el-button>
          <el-button size="small" type="success" @click="$router.push(`/persons/${row._id}/content`)">内容</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination :total="total" :page-size="pageSize" :current-page="page" @current-change="(p:number) => { page=p; fetchList(); }" layout="total,prev,pager,next" style="margin-top:16px" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getPersons, deletePerson } from '../api/person';

const router = useRouter();
const list = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(10);
const keyword = ref('');
const filterStatus = ref('');
const loading = ref(false);

async function fetchList() {
  loading.value = true;
  try {
    const res: any = await getPersons({ page: page.value, pageSize: pageSize.value, keyword: keyword.value, status: filterStatus.value });
    list.value = res.data.list;
    total.value = res.data.total;
  } catch {}
  loading.value = false;
}

function openEdit(row?: any) {
  if (row) router.push(`/persons/edit/${row._id}`);
  else router.push('/persons/new');
}

async function handleDelete(row: any) {
  try {
    await ElMessageBox.confirm(`确定删除 ${row.name}？`, '确认', { type: 'warning' });
    await deletePerson(row._id);
    ElMessage.success('删除成功');
    fetchList();
  } catch {}
}

onMounted(fetchList);
</script>

<style scoped>
.toolbar { display: flex; gap: 12px; margin-bottom: 16px; align-items: center; }
</style>
