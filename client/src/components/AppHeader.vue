<template>
  <header class="app-header" :class="{ scrolled }">
    <div class="header-inner">
      <router-link to="/" class="logo">
        <span class="logo-text">{{ siteName }}</span>
        <span class="chinese-seal">传</span>
      </router-link>
      <nav class="nav-links">
        <router-link to="/">首页</router-link>
        <router-link to="/persons">人物</router-link>
        <router-link to="/articles">资讯</router-link>
        <router-link to="/search">
          <el-icon><Search /></el-icon>
        </router-link>
        <template v-if="auth.isLoggedIn">
          <el-dropdown>
            <span class="user-dropdown-trigger">
              <el-icon><User /></el-icon>
              {{ auth.user?.username }}
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="$router.push('/favorites')">我的收藏</el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <router-link v-else to="/login">登录</router-link>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';
import { User } from '@element-plus/icons-vue';

const auth = useAuthStore();
const router = useRouter();

const siteName = '人物传记';
const scrolled = ref(false);
function onScroll() { scrolled.value = window.scrollY > 60; }
onMounted(() => window.addEventListener('scroll', onScroll));
onUnmounted(() => window.removeEventListener('scroll', onScroll));

function handleLogout() {
  auth.logout();
  router.push('/');
}
</script>

<style scoped>
.app-header {
  position: fixed; top: 0; left: 0; right: 0; z-index: 100;
  background: rgba(44,44,44,0.95);
  transition: all 0.3s;
}
.app-header.scrolled { background: rgba(44,44,44,0.98); box-shadow: 0 2px 12px rgba(0,0,0,0.3); }
.header-inner {
  max-width: 1200px; margin: 0 auto; padding: 0 20px;
  display: flex; align-items: center; justify-content: space-between; height: 64px;
}
.logo { display: flex; align-items: center; gap: 12px; }
.logo-text { color: #F5F0E8; font-family: 'Noto Serif SC', serif; font-size: 22px; }
.nav-links { display: flex; gap: 32px; }
.nav-links a { color: #ccc; font-size: 15px; }
.nav-links a:hover { color: #C41E1A; }
.user-dropdown-trigger {
  color: #ccc;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 15px;
}
.user-dropdown-trigger:hover { color: #C41E1A; }
</style>
