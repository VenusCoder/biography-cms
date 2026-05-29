<template>
  <div>
    <el-table :data="list" border stripe v-loading="loading">
      <el-table-column prop="visitorName" label="访客" width="120" />
      <el-table-column prop="content" label="内容" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }"><el-tag :type="row.status === 'approved' ? 'success' : 'warning'" size="small">{{ row.status === 'approved' ? '已通过' : '待审核' }}</el-tag></template>
      </el-table-column>
      <el-table-column prop="createdAt" label="时间" width="180" />
      <el-table-column label="操作" width="180">
        <template #default="{ row }">
          <el-button v-if="row.status==='pending'" size="small" type="success" @click="handleApprove(row)">通过</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination :total="total" :page-size="20" :current-page="page" @current-change="(p:number)=>{page=p;fetchList();}" layout="total,prev,pager,next" style="margin-top:16px" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getMessages, approveMessage } from '../api/system';
import { deleteSubResource } from '../api/subResource';
const list = ref<any[]>([]); const total = ref(0); const page = ref(1); const loading = ref(false);

async function fetchList() {
  loading.value = true;
  try { const res: any = await getMessages({ page: page.value }); list.value = res.data.list; total.value = res.data.total; } catch {}
  loading.value = false;
}
async function handleApprove(row: any) { await approveMessage(row._id); ElMessage.success('已通过'); fetchList(); }
async function handleDelete(row: any) {
  try { await ElMessageBox.confirm('确定删除？','确认',{type:'warning'}); await deleteSubResource('messages', row._id); ElMessage.success('已删除'); fetchList(); } catch {}
}
onMounted(fetchList);
</script>
