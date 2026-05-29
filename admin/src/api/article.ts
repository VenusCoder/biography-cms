import request from './request';

export function getArticles(params: any) { return request.get('/articles/admin', { params }); }
export function getArticle(slug: string) { return request.get(`/articles/${slug}`); }
export function createArticle(data: any) { return request.post('/articles', data); }
export function updateArticle(id: string, data: any) { return request.put(`/articles/${id}`, data); }
export function deleteArticle(id: string) { return request.delete(`/articles/${id}`); }
