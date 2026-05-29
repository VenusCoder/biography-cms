<template>
  <el-container class="admin-layout">
    <el-aside :width="collapsed ? '64px' : '220px'">
      <div class="logo">
        <span v-if="!collapsed">人物传记管理</span>
        <span v-else>传记</span>
      </div>
      <el-menu
        :default-active="route.path"
        :collapse="collapsed"
        router
        background-color="#2C2C2C"
        text-color="#ccc"
        active-text-color="#C41E1A"
      >
        <el-menu-item index="/dashboard">
          <el-icon><DataAnalysis /></el-icon><span>仪表盘</span>
        </el-menu-item>
        <el-sub-menu index="content">
          <template #title><el-icon><Document /></el-icon><span>内容管理</span></template>
          <el-menu-item index="/persons">人物管理</el-menu-item>
          <el-menu-item index="/articles">新闻管理</el-menu-item>
          <el-menu-item index="/pages">页面管理</el-menu-item>
        </el-sub-menu>
        <el-sub-menu index="system">
          <template #title><el-icon><Setting /></el-icon><span>系统设置</span></template>
          <el-menu-item index="/settings">站点设置</el-menu-item>
          <el-menu-item index="/admins">管理员</el-menu-item>
          <el-menu-item index="/logs">操作日志</el-menu-item>
        </el-sub-menu>
        <el-menu-item index="/messages">
          <el-icon><ChatDotRound /></el-icon><span>留言审核</span>
        </el-menu-item>
        <el-menu-item index="/tools">
          <el-icon><Upload /></el-icon><span>数据工具</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header>
        <div class="header-left">
          <el-button @click="collapsed = !collapsed" text>
            <el-icon><Fold v-if="!collapsed"/><Expand v-else/></el-icon>
          </el-button>
        </div>
        <div class="header-right">
          <span>{{ auth.user?.username }}</span>
          <el-button text @click="auth.logout()">退出</el-button>
        </div>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const route = useRoute();
const auth = useAuthStore();
const collapsed = ref(false);
</script>

<style scoped>
.admin-layout { height: 100vh; }
.el-aside { background-color: #2C2C2C; transition: width 0.3s; overflow: hidden; }
.logo { height: 60px; display: flex; align-items: center; justify-content: center; color: #C41E1A; font-size: 18px; font-weight: bold; }
.el-header { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #eee; }
.header-right { display: flex; align-items: center; gap: 12px; }
.el-main { background: #f5f5f5; }
</style>
