<template>
  <div>
    <el-table :data="list" border stripe v-loading="loading">
      <el-table-column label="操作人" width="140">
        <template #default="{ row }">{{ row.adminId?.username || '-' }}</template>
      </el-table-column>
      <el-table-column prop="action" label="操作" width="120" />
      <el-table-column prop="target" label="目标" width="200" />
      <el-table-column prop="detail" label="详情" />
      <el-table-column prop="createdAt" label="时间" width="200" />
    </el-table>
    <el-pagination :total="total" :page-size="20" :current-page="page" @current-change="(p:number)=>{page=p;fetchList();}" layout="total,prev,pager,next" style="margin-top:16px" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getLogs } from '../api/system';
const list = ref([]); const total = ref(0); const page = ref(1); const loading = ref(false);

async function fetchList() {
  loading.value = true;
  try { const res: any = await getLogs({ page: page.value }); list.value = res.data.list; total.value = res.data.total; } catch {}
  loading.value = false;
}
onMounted(fetchList);
</script>
