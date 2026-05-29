<template>
  <footer class="app-footer">
    <div class="footer-inner">
      <div class="footer-info">
        <span class="chinese-seal">传</span>
        <p>人物传记 - 记录人生，传承精神</p>
      </div>
      <p class="copyright">&copy; {{ year }} 人物传记. All rights reserved.</p>
    </div>
  </footer>
</template>

<script setup lang="ts">
const year = new Date().getFullYear();
</script>

<style scoped>
.app-footer {
  background: #2C2C2C; color: #999; padding: 40px 20px 20px; text-align: center;
}
.footer-info { display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 16px; }
</style>
