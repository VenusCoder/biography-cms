<template>
  <div>
    <el-button type="primary" @click="openDialog()" style="margin-bottom:16px">新建管理员</el-button>
    <el-table :data="list" border stripe>
      <el-table-column prop="username" label="用户名" width="160" />
      <el-table-column prop="role" label="角色" width="120" />
      <el-table-column prop="createdAt" label="创建时间" width="200" />
      <el-table-column label="操作" min-width="200">
        <template #default="{ row }">
          <el-button size="small" @click="openDialog(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑管理员' : '新建管理员'" width="450px">
      <el-form :model="dialogForm" label-width="80px">
        <el-form-item label="用户名"><el-input v-model="dialogForm.username" /></el-form-item>
        <el-form-item label="密码"><el-input v-model="dialogForm.password" type="password" :placeholder="editingId ? '留空不修改' : '请输入密码'" /></el-form-item>
        <el-form-item label="角色">
          <el-select v-model="dialogForm.role">
            <el-option label="超级管理员" value="super" /><el-option label="管理员" value="admin" /><el-option label="编辑" value="editor" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer><el-button @click="dialogVisible=false">取消</el-button><el-button type="primary" @click="handleDialogSave">保存</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getAdmins, createAdmin, updateAdmin, deleteAdmin } from '../api/system';
const list = ref<any[]>([]); const dialogVisible = ref(false); const editingId = ref<string | null>(null);
const dialogForm = reactive({ username: '', password: '', role: 'admin' });

async function fetchList() { try { const res: any = await getAdmins(); list.value = res.data; } catch {} }

function openDialog(row?: any) {
  dialogForm.username = ''; dialogForm.password = ''; dialogForm.role = 'admin'; editingId.value = null;
  if (row) { dialogForm.username = row.username; dialogForm.role = row.role; editingId.value = row._id; }
  dialogVisible.value = true;
}

async function handleDialogSave() {
  try {
    if (editingId.value) {
      const data: any = { role: dialogForm.role }; if (dialogForm.password) data.password = dialogForm.password;
      await updateAdmin(editingId.value, data);
    } else { await createAdmin(dialogForm); }
    ElMessage.success('保存成功'); dialogVisible.value = false; fetchList();
  } catch {}
}

async function handleDelete(row: any) {
  try { await ElMessageBox.confirm(`确定删除管理员 ${row.username}？`, '确认', { type: 'warning' }); await deleteAdmin(row._id); ElMessage.success('已删除'); fetchList(); } catch {}
}
onMounted(fetchList);
</script>
