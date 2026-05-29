<template>
  <div class="client-layout">
    <AppHeader />
    <main><router-view /></main>
    <AppFooter />
  </div>
</template>

<script setup lang="ts">
import AppHeader from '../components/AppHeader.vue';
import AppFooter from '../components/AppFooter.vue';
</script>
