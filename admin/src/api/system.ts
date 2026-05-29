import request from './request';

export function getSettings() { return request.get('/site/settings'); }
export function updateSettings(data: any) { return request.put('/site/settings', data); }
export function getAdmins() { return request.get('/admins'); }
export function createAdmin(data: any) { return request.post('/admins', data); }
export function updateAdmin(id: string, data: any) { return request.put(`/admins/${id}`, data); }
export function deleteAdmin(id: string) { return request.delete(`/admins/${id}`); }
export function getLogs(params: any) { return request.get('/logs', { params }); }
export function getStats() { return request.get('/stats'); }
export function exportData() { return request.get('/export'); }
export function importData(data: any) { return request.post('/import', data); }
export function getMessages(params: any) { return request.get('/messages/admin', { params }); }
export function approveMessage(id: string) { return request.put(`/messages/${id}/approve`); }
