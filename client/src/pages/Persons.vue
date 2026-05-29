<template>
  <div class="container persons-page">
    <h2 class="section-title" style="padding-top:100px">人物名录</h2>
    <div class="filters">
      <el-input v-model="keyword" placeholder="搜索人物..." style="width:260px" clearable @input="fetchList" />
      <el-select v-model="occupation" placeholder="职业筛选" clearable @change="fetchList">
        <el-option label="政治家" value="政治家" /><el-option label="文学家" value="文学家" />
        <el-option label="艺术家" value="艺术家" /><el-option label="科学家" value="科学家" />
        <el-option label="军事家" value="军事家" /><el-option label="其他" value="其他" />
      </el-select>
    </div>
    <el-row :gutter="24">
      <el-col v-for="p in list" :key="p._id" :xs="12" :sm="8" :md="6">
        <el-card shadow="hover" class="person-card" @click="$router.push(`/persons/${p.slug}`)">
          <img :src="p.avatar || '/placeholder.svg'" />
          <div class="info"><h4>{{ p.name }}</h4><p>{{ p.occupation }} &middot; {{ p.birthplace }}</p></div>
        </el-card>
      </el-col>
    </el-row>
    <el-pagination :total="total" :page-size="12" :current-page="page" @current-change="(p:number)=>{page=p;fetchList();}" layout="total,prev,pager,next" style="margin:24px 0;justify-content:center" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getPersons } from '../api/person';
const list = ref([]); const total = ref(0); const page = ref(1);
const keyword = ref(''); const occupation = ref('');

async function fetchList() {
  const res: any = await getPersons({ page: page.value, pageSize: 12, keyword: keyword.value, occupation: occupation.value, status: 'published' });
  list.value = res.data.list; total.value = res.data.total;
}
onMounted(fetchList);
</script>

<style scoped>
.persons-page { padding-bottom: 60px; }
.filters { display: flex; gap: 16px; margin-bottom: 24px; }
.person-card { cursor: pointer; }
.person-card img { width: 100%; height: 220px; object-fit: cover; border-radius: 4px; }
.info { padding: 12px; text-align: center; }
.info p { color: #888; font-size: 13px; margin-top: 4px; }
</style>
