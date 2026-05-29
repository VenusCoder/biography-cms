<template>
  <div class="home">
    <section class="hero">
      <div class="hero-overlay">
        <h1>人物传记</h1>
        <p class="hero-subtitle">记录不凡人生，传承永恒精神</p>
      </div>
    </section>

    <section class="paper-section">
      <div class="container">
        <h2 class="section-title"><span class="chinese-seal">荐</span> 推荐人物</h2>
        <el-row :gutter="24">
          <el-col v-for="p in recommendedPersons" :key="p._id" :xs="12" :sm="8" :md="6">
            <el-card :body-style="{padding:0}" shadow="hover" class="person-card" @click="$router.push(`/persons/${p.slug}`)">
              <img :src="p.avatar || '/placeholder.svg'" class="person-avatar" />
              <div class="person-info"><h4>{{ p.name }}</h4><p>{{ p.occupation }}</p></div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </section>

    <section class="container" style="padding:60px 0">
      <h2 class="section-title">新闻资讯</h2>
      <el-row :gutter="24">
        <el-col v-for="a in articles" :key="a._id" :xs="24" :sm="12" :md="8">
          <el-card shadow="hover" class="news-card" @click="$router.push(`/articles/${a.slug}`)">
            <img :src="a.cover" class="news-cover" />
            <h4>{{ a.title }}</h4>
            <p class="news-summary">{{ a.summary }}</p>
          </el-card>
        </el-col>
      </el-row>
    </section>

    <section class="paper-section">
      <div class="container">
        <h2 class="section-title">编者按</h2>
        <div class="content-text" v-html="siteInfo.editorNote"></div>
      </div>
    </section>

    <section class="container" style="padding:60px 0">
      <el-row :gutter="40">
        <el-col :xs="24" :md="14">
          <h2 class="section-title">关于我们</h2>
          <div class="content-text" v-html="siteInfo.aboutUs"></div>
        </el-col>
        <el-col :xs="24" :md="10">
          <h2 class="section-title">联系方式</h2>
          <div class="content-text" v-html="siteInfo.contact"></div>
        </el-col>
      </el-row>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getPersons } from '../api/person';
import { getArticles } from '../api/article';
import request from '../api/request';

const recommendedPersons = ref<any[]>([]);
const articles = ref<any[]>([]);
const siteInfo = ref<any>({});

onMounted(async () => {
  try {
    const [pRes, aRes, sRes]: any[] = await Promise.all([
      getPersons({ isRecommended: true, status: 'published' }),
      getArticles({ status: 'published', pageSize: 6 }),
      request.get('/site/settings'),
    ]);
    recommendedPersons.value = pRes.data.list;
    articles.value = aRes.data.list;
    siteInfo.value = sRes.data;
  } catch {}
});
</script>

<style scoped>
.hero { height: 60vh; background: linear-gradient(135deg, #2C2C2C, #1B4F72); display: flex; align-items: center; justify-content: center; text-align: center; }
.hero h1 { font-family: 'Noto Serif SC', serif; font-size: 48px; color: #F5F0E8; margin-bottom: 12px; }
.hero-subtitle { color: #ccc; font-size: 18px; }
.person-card { cursor: pointer; }
.person-card img { width: 100%; height: 200px; object-fit: cover; }
.person-info { padding: 16px; text-align: center; }
.person-info p { color: #888; font-size: 13px; margin-top: 4px; }
.news-card { cursor: pointer; }
.news-card img { width: 100%; height: 180px; object-fit: cover; }
.news-summary { color: #666; font-size: 14px; margin-top: 8px; }
.content-text { font-size: 16px; line-height: 1.8; }
</style>
