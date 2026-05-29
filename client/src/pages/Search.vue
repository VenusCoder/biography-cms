<template>
  <div class="container search-page">
    <h2 style="padding-top:100px">搜索结果</h2>
    <el-input v-model="keyword" placeholder="搜索人物或文章..." size="large" @keyup.enter="search" style="margin:20px 0" />
    <el-tabs v-model="activeTab">
      <el-tab-pane label="人物" name="persons">
        <el-row :gutter="24">
          <el-col v-for="p in personResults" :key="p._id" :xs="12" :sm="8" :md="6">
            <el-card shadow="hover" @click="$router.push(`/persons/${p.slug}`)" style="cursor:pointer;margin-bottom:16px">
              <img :src="p.avatar" style="width:100%;height:180px;object-fit:cover" /><h4 style="padding:8px">{{ p.name }}</h4>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>
      <el-tab-pane label="文章" name="articles">
        <el-card v-for="a in articleResults" :key="a._id" shadow="hover" @click="$router.push(`/articles/${a.slug}`)" style="cursor:pointer;margin-bottom:12px">
          <h4>{{ a.title }}</h4><p class="text-muted">{{ a.summary }}</p>
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { getPersons } from '../api/person';
import { getArticles } from '../api/article';

const keyword = ref(''); const activeTab = ref('persons');
const personResults = ref([]); const articleResults = ref([]);

async function search() {
  const [pRes, aRes]: any[] = await Promise.all([
    getPersons({ keyword: keyword.value }),
    getArticles({ keyword: keyword.value }),
  ]);
  personResults.value = pRes.data.list;
  articleResults.value = aRes.data.list;
}
</script>

<style scoped>
.search-page { padding-bottom: 60px; }
.text-muted { color: #999; font-size: 13px; }
</style>
