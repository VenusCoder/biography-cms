<template>
  <div class="person-content">
    <el-page-header @back="$router.back()" content="人物内容管理" />
    <el-tabs v-model="activeTab" style="margin-top:16px">
      <el-tab-pane v-for="tab in tabs" :key="tab.key" :label="tab.label" :name="tab.key">
        <div class="toolbar">
          <el-button type="primary" size="small" @click="openDialog()">新增</el-button>
        </div>
        <el-table :data="items" border stripe>
          <el-table-column v-for="col in tab.columns" :key="col.prop" :prop="col.prop" :label="col.label" :width="col.width" />
          <el-table-column label="操作" width="160">
            <template #default="{ row }">
              <el-button size="small" @click="openDialog(row)">编辑</el-button>
              <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="dialogForm" label-width="80px">
        <template v-for="field in currentTab?.fields" :key="field.prop">
          <el-form-item :label="field.label" v-if="field.type === 'input'">
            <el-input v-model="dialogForm[field.prop]" />
          </el-form-item>
          <el-form-item :label="field.label" v-if="field.type === 'textarea'">
            <el-input v-model="dialogForm[field.prop]" type="textarea" :rows="3" />
          </el-form-item>
          <el-form-item :label="field.label" v-if="field.type === 'select'">
            <el-select v-model="dialogForm[field.prop]">
              <el-option v-for="o in field.options" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleDialogSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getSubResources, createSubResource, updateSubResource, deleteSubResource } from '../api/subResource';

const route = useRoute();
const personId = route.params.personId as string;
const activeTab = ref('timeline');
const items = ref<any[]>([]);
const dialogVisible = ref(false);
const dialogForm = ref<any>({});
const editingId = ref<string | null>(null);

const tabs = [
  { key: 'timeline', label: '时间线', columns: [{prop:'year',label:'年份',width:'100'},{prop:'title',label:'标题'},{prop:'icon',label:'图标',width:'80'}], fields: [{prop:'year',label:'年份',type:'input'},{prop:'title',label:'标题',type:'input'},{prop:'content',label:'内容',type:'textarea'},{prop:'icon',label:'图标',type:'input'},{prop:'sort',label:'排序',type:'input'}] },
  { key: 'life-stages', label: '生平经历', columns: [{prop:'stage',label:'阶段',width:'100'},{prop:'title',label:'标题'}], fields: [{prop:'stage',label:'阶段',type:'select',options:[{label:'童年',value:'childhood'},{label:'青年',value:'youth'},{label:'中年',value:'middle'},{label:'老年',value:'elder'}]},{prop:'title',label:'标题',type:'input'},{prop:'content',label:'内容',type:'textarea'},{prop:'cover',label:'封面图',type:'input'},{prop:'sort',label:'排序',type:'input'}] },
  { key: 'history-events', label: '历史事迹', columns: [{prop:'title',label:'标题'},{prop:'date',label:'日期',width:'120'},{prop:'category',label:'分类',width:'100'}], fields: [{prop:'title',label:'标题',type:'input'},{prop:'date',label:'日期',type:'input'},{prop:'content',label:'内容',type:'textarea'},{prop:'category',label:'分类',type:'input'}] },
  { key: 'reflections', label: '人生感悟', columns: [{prop:'title',label:'标题'},{prop:'tags',label:'标签'}], fields: [{prop:'title',label:'标题',type:'input'},{prop:'content',label:'内容',type:'textarea'},{prop:'tags',label:'标签(逗号分隔)',type:'input'}] },
  { key: 'works', label: '作品', columns: [{prop:'title',label:'标题'},{prop:'year',label:'年份',width:'100'},{prop:'category',label:'分类',width:'100'}], fields: [{prop:'title',label:'标题',type:'input'},{prop:'cover',label:'封面图',type:'input'},{prop:'desc',label:'描述',type:'textarea'},{prop:'year',label:'年份',type:'input'},{prop:'category',label:'分类',type:'input'}] },
  { key: 'albums', label: '相册', columns: [{prop:'title',label:'标题'},{prop:'desc',label:'描述'},{prop:'sort',label:'排序',width:'80'}], fields: [{prop:'title',label:'标题',type:'input'},{prop:'cover',label:'封面图',type:'input'},{prop:'desc',label:'描述',type:'textarea'},{prop:'sort',label:'排序',type:'input'}] },
  { key: 'family', label: '家族关系', columns: [{prop:'name',label:'姓名',width:'100'},{prop:'relation',label:'关系',width:'100'},{prop:'desc',label:'描述'}], fields: [{prop:'name',label:'姓名',type:'input'},{prop:'relation',label:'关系',type:'input'},{prop:'avatar',label:'头像',type:'input'},{prop:'desc',label:'描述',type:'textarea'}] },
  { key: 'footprints', label: '足迹', columns: [{prop:'location',label:'地点',width:'120'},{prop:'year',label:'年份',width:'80'},{prop:'desc',label:'描述'}], fields: [{prop:'location',label:'地点',type:'input'},{prop:'coordinates',label:'坐标',type:'input'},{prop:'year',label:'年份',type:'input'},{prop:'desc',label:'描述',type:'textarea'}] },
  { key: 'quotes', label: '社会评价', columns: [{prop:'author',label:'作者',width:'120'},{prop:'content',label:'内容'},{prop:'source',label:'来源',width:'120'}], fields: [{prop:'author',label:'作者',type:'input'},{prop:'content',label:'内容',type:'textarea'},{prop:'source',label:'来源',type:'input'}] },
];

const currentTab = computed(() => tabs.find(t => t.key === activeTab.value));

async function fetchItems() {
  if (!currentTab.value) return;
  const res: any = await getSubResources(personId, activeTab.value);
  items.value = res.data.list;
}

function openDialog(row?: any) {
  dialogForm.value = row ? { ...row, tags: row.tags?.join?.(',') || '' } : {};
  editingId.value = row?._id || null;
  dialogVisible.value = true;
}

async function handleDialogSave() {
  const data = { ...dialogForm.value };
  if (data.tags && typeof data.tags === 'string') data.tags = data.tags.split(',').map((s:string) => s.trim());
  if (editingId.value) {
    await updateSubResource(activeTab.value, editingId.value, data);
  } else {
    await createSubResource(personId, activeTab.value, data);
  }
  ElMessage.success('保存成功');
  dialogVisible.value = false;
  fetchItems();
}

async function handleDelete(row: any) {
  try {
    await ElMessageBox.confirm('确定删除？', '确认', { type: 'warning' });
    await deleteSubResource(activeTab.value, row._id);
    ElMessage.success('删除成功');
    fetchItems();
  } catch {}
}

const dialogTitle = computed(() => editingId.value ? '编辑' : '新建');

onMounted(fetchItems);
</script>

<style scoped>
.toolbar { margin-bottom: 12px; }
</style>
