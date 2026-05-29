<template>
  <div class="container">
    <h2 class="section-title" style="padding-top:100px">新闻资讯</h2>
    <el-row :gutter="24">
      <el-col v-for="a in list" :key="a._id" :xs="24" :sm="12" :md="8" style="margin-bottom:24px">
        <el-card shadow="hover" class="article-card" @click="$router.push(`/articles/${a.slug}`)">
          <img :src="a.cover" class="article-cover" />
          <div style="padding:16px">
            <el-tag size="small" style="margin-bottom:8px">{{ a.category }}</el-tag>
            <h4>{{ a.title }}</h4>
            <p class="text-muted">{{ a.summary }}</p>
            <p class="text-muted" style="margin-top:8px">{{ a.createdAt?.slice(0,10) }}</p>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-pagination :total="total" :page-size="9" :current-page="page" @current-change="(p:number)=>{page=p;fetchList();}" layout="total,prev,pager,next" style="margin:24px 0;justify-content:center" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getArticles } from '../api/article';
const list = ref([]); const total = ref(0); const page = ref(1);

async function fetchList() {
  const res: any = await getArticles({ page: page.value, pageSize: 9, status: 'published' });
  list.value = res.data.list; total.value = res.data.total;
}
onMounted(fetchList);
</script>

<style scoped>
.article-card { cursor: pointer; }
.article-card img { width: 100%; height: 200px; object-fit: cover; }
.text-muted { color: #999; font-size: 13px; }
</style>
