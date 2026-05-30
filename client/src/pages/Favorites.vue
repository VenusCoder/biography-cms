<template>
  <div class="favorites-page">
    <div class="page-container">
      <h1 class="page-title">我的收藏</h1>
      <div v-if="loading" class="loading">加载中...</div>
      <div v-else-if="!favorites.length" class="empty">
        <el-empty description="还没有收藏内容" />
        <el-button type="primary" @click="$router.push('/persons')">去发现人物</el-button>
      </div>
      <div v-else class="fav-list">
        <div v-for="fav in favorites" :key="fav._id" class="fav-item">
          <span class="fav-type">{{ fav.targetType === 'Person' ? '人物' : '文章' }}</span>
          <span class="fav-id">ID: {{ fav.targetId }}</span>
          <span class="fav-date">{{ new Date(fav.createdAt).toLocaleDateString('zh-CN') }}</span>
          <el-button type="danger" size="small" @click="handleRemove(fav._id)">取消收藏</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { listFavorites, removeFavorite } from '../api/favorite';
import { ElMessage } from 'element-plus';

const favorites = ref<any[]>([]);
const loading = ref(true);

async function fetchFavorites() {
  loading.value = true;
  try {
    const res: any = await listFavorites();
    favorites.value = res.data;
  } catch {}
  loading.value = false;
}

async function handleRemove(id: string) {
  try {
    await removeFavorite(id);
    ElMessage.success('已取消收藏');
    favorites.value = favorites.value.filter(f => f._id !== id);
  } catch {}
}

onMounted(fetchFavorites);
</script>

<style scoped>
.favorites-page {
  min-height: 100vh;
  padding-top: 80px;
  background: #fafafa;
}
.page-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px 20px;
}
.page-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 28px;
  color: #2C2C2C;
  margin-bottom: 32px;
  text-align: center;
}
.loading { text-align: center; color: #999; padding: 60px 0; }
.empty { text-align: center; padding: 60px 0; }
.fav-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  margin-bottom: 12px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
}
.fav-type {
  font-weight: 600;
  color: #C41E1A;
  min-width: 48px;
}
.fav-id { flex: 1; color: #666; font-size: 14px; }
.fav-date { color: #999; font-size: 13px; }
</style>
