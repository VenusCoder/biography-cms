<template>
  <div class="person-detail" v-if="person._id">
    <section class="detail-hero" :style="{ backgroundImage: `linear-gradient(rgba(44,44,44,0.85), rgba(44,44,44,0.85)), url(${person.banner || ''})`, backgroundSize: 'cover', backgroundPosition: 'center' }">
      <div class="hero-content">
        <img :src="person.avatar || '/placeholder.svg'" class="hero-avatar" />
        <h1>{{ person.name }}</h1>
        <p class="hero-subtitle">{{ person.occupation }} &middot; {{ person.birthplace }}</p>
        <p class="hero-dates" v-if="person.birthDate">{{ person.birthDate?.slice(0,4) }} — {{ person.deathDate?.slice(0,4) || '至今' }}</p>
      </div>
    </section>

    <div class="container">
      <section class="paper-section"><h2 class="section-title"><span class="chinese-seal">传</span> 人物简介</h2><div class="content-text">{{ person.summary }}</div></section>

      <section class="section"><h2 class="section-title">生平经历</h2>
        <el-timeline><el-timeline-item v-for="s in lifeStages" :key="s._id" :timestamp="stageLabel(s.stage)" placement="top"><el-card><h4>{{ s.title }}</h4><p>{{ s.content }}</p></el-card></el-timeline-item></el-timeline>
      </section>

      <section class="section"><h2 class="section-title">时间线</h2>
        <el-timeline><el-timeline-item v-for="t in timelines" :key="t._id" :timestamp="t.year" placement="top"><el-card><h4>{{ t.title }}</h4><p>{{ t.content }}</p></el-card></el-timeline-item></el-timeline>
      </section>

      <section class="paper-section"><h2 class="section-title">历史事迹</h2>
        <el-row :gutter="20"><el-col v-for="e in historyEvents" :key="e._id" :md="6" :sm="12" style="margin-bottom:16px"><el-card><h4>{{ e.title }}</h4><p class="text-muted">{{ e.date }}</p><p>{{ e.content }}</p></el-card></el-col></el-row>
      </section>

      <section class="section"><h2 class="section-title">人生感悟</h2>
        <div v-for="r in reflections" :key="r._id" class="reflection-card"><blockquote>{{ r.content }}</blockquote><cite>— {{ r.title }}</cite><div class="tags" style="margin-top:8px"><el-tag v-for="t in r.tags" :key="t" size="small" style="margin-right:8px">{{ t }}</el-tag></div></div>
      </section>

      <section class="paper-section"><h2 class="section-title">作品</h2>
        <el-row :gutter="20"><el-col v-for="w in works" :key="w._id" :md="4" :sm="8" :xs="12"><el-card :body-style="{padding:0}" shadow="hover"><img :src="w.cover" style="width:100%;height:200px;object-fit:cover" /><div style="padding:12px"><h4>{{ w.title }}</h4><p class="text-muted">{{ w.year }}</p></div></el-card></el-col></el-row>
      </section>

      <section class="section"><h2 class="section-title">相册</h2>
        <el-row :gutter="20"><el-col v-for="a in albums" :key="a._id" :md="6" :sm="12"><el-card shadow="hover"><img :src="a.cover" style="width:100%;height:180px;object-fit:cover" /><h4 style="margin-top:8px">{{ a.title }}</h4><p class="text-muted">{{ a.desc }}</p></el-card></el-col></el-row>
      </section>

      <section class="paper-section"><h2 class="section-title">家族关系</h2>
        <el-row :gutter="16"><el-col v-for="f in family" :key="f._id" :md="4" :sm="8" :xs="12"><div class="family-card"><img :src="f.avatar || '/placeholder.svg'" class="family-avatar" /><h4>{{ f.name }}</h4><el-tag size="small">{{ f.relation }}</el-tag><p>{{ f.desc }}</p></div></el-col></el-row>
      </section>

      <section class="section"><h2 class="section-title">足迹</h2>
        <el-row :gutter="16"><el-col v-for="fp in footprints" :key="fp._id" :md="6" :sm="12"><el-card><h4>{{ fp.location }}</h4><p class="text-muted">{{ fp.year }}</p><p>{{ fp.desc }}</p></el-card></el-col></el-row>
      </section>

      <section class="paper-section"><h2 class="section-title">社会评价</h2>
        <div v-for="q in quotes" :key="q._id" class="quote-card"><blockquote>"{{ q.content }}"</blockquote><cite>— {{ q.author }} &middot; {{ q.source }}</cite></div>
      </section>

      <section class="section"><h2 class="section-title">留言</h2>
        <div v-for="m in messages" :key="m._id" class="message-item"><strong>{{ m.visitorName }}</strong><span class="text-muted" style="margin-left:12px">{{ m.createdAt?.slice(0,10) }}</span><p>{{ m.content }}</p></div>
        <el-card style="margin-top:24px"><h4>写留言</h4>
          <el-form :model="msgForm" @submit.prevent="submitMessage">
            <el-form-item><el-input v-model="msgForm.visitorName" placeholder="你的昵称" /></el-form-item>
            <el-form-item><el-input v-model="msgForm.content" type="textarea" :rows="3" placeholder="写下你想说的话..." /></el-form-item>
            <el-form-item><el-button type="primary" native-type="submit" :loading="sending">提交留言</el-button></el-form-item>
          </el-form>
        </el-card>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getPerson } from '../api/person';
import request from '../api/request';

const route = useRoute();
const person = ref<any>({});
const timelines = ref([]); const lifeStages = ref([]); const historyEvents = ref([]);
const reflections = ref([]); const works = ref([]); const albums = ref([]);
const family = ref([]); const footprints = ref([]); const quotes = ref([]);
const messages = ref([]); const sending = ref(false);
const msgForm = reactive({ visitorName: '', content: '' });

const stageLabel = (s: string) => ({ childhood:'童年', youth:'青年', middle:'中年', elder:'老年' }[s] || s);

async function loadSection(url: string) {
  try { const res: any = await request.get(url); return res.data.list; } catch { return []; }
}

onMounted(async () => {
  try {
    const pRes: any = await getPerson(route.params.slug as string);
    person.value = pRes.data;
    const id = person.value._id;
    const results = await Promise.all([
      loadSection(`/persons/${id}/timeline`), loadSection(`/persons/${id}/life-stages`),
      loadSection(`/persons/${id}/history-events`), loadSection(`/persons/${id}/reflections`),
      loadSection(`/persons/${id}/works`), loadSection(`/persons/${id}/albums`),
      loadSection(`/persons/${id}/family`), loadSection(`/persons/${id}/footprints`),
      loadSection(`/persons/${id}/quotes`), loadSection(`/persons/${id}/messages`),
    ]);
    [timelines.value, lifeStages.value, historyEvents.value, reflections.value,
     works.value, albums.value, family.value, footprints.value, quotes.value, messages.value] = results;
    if (person.value.seo?.title) { document.title = person.value.seo.title; }
  } catch {}
});

async function submitMessage() {
  if (!msgForm.visitorName || !msgForm.content) { ElMessage.warning('请填写昵称和内容'); return; }
  sending.value = true;
  try {
    await request.post(`/persons/${person.value._id}/messages`, msgForm);
    ElMessage.success('留言已提交，审核后显示');
    msgForm.visitorName = ''; msgForm.content = '';
  } catch {}
  sending.value = false;
}
</script>

<style scoped>
.detail-hero { min-height: 350px; display: flex; align-items: center; justify-content: center; text-align: center; color: #F5F0E8; }
.hero-avatar { width: 120px; height: 120px; border-radius: 50%; border: 4px solid #C41E1A; object-fit: cover; }
.hero-content h1 { font-family: 'Noto Serif SC', serif; font-size: 36px; margin: 16px 0; }
.container { max-width: 900px; margin: 0 auto; padding: 0 20px; }
.section { padding: 40px 0; }
.section-title { font-size: 24px; margin-bottom: 24px; display: flex; align-items: center; gap: 12px; }
.text-muted { color: #999; font-size: 13px; }
.content-text { font-size: 16px; line-height: 1.8; }
.reflection-card { margin-bottom: 24px; padding: 20px; background: #F5F0E8; border-left: 4px solid #C41E1A; }
.reflection-card blockquote { font-size: 16px; font-style: italic; margin-bottom: 8px; }
.quote-card { margin-bottom: 16px; padding: 16px 20px; border-left: 3px solid #1B4F72; }
.family-card { text-align: center; padding: 16px; }
.family-avatar { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; }
.message-item { padding: 12px 0; border-bottom: 1px solid #eee; }
.hero-subtitle { color: #ccc; }
.hero-dates { color: #C41E1A; font-size: 18px; margin-top: 8px; }
</style>
