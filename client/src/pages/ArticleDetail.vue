<template>
  <div class="container" style="padding-top:100px;padding-bottom:60px;max-width:800px" v-if="article._id">
    <h1 class="article-title">{{ article.title }}</h1>
    <p class="text-muted">{{ article.category }} &middot; {{ article.createdAt?.slice(0,10) }}</p>
    <img v-if="article.cover" :src="article.cover" class="article-cover" />
    <div class="article-content" v-html="article.content"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getArticle } from '../api/article';

const route = useRoute();
const article = ref<any>({});

onMounted(async () => {
  try { const res: any = await getArticle(route.params.slug as string); article.value = res.data; } catch {}
});
</script>

<style scoped>
.article-title { font-family: 'Noto Serif SC', serif; font-size: 32px; margin-bottom: 12px; }
.text-muted { color: #999; font-size: 14px; margin-bottom: 24px; }
.article-cover { width: 100%; max-height: 400px; object-fit: cover; border-radius: 8px; margin-bottom: 24px; }
.article-content { font-size: 16px; line-height: 1.9; }
</style>
