import request from './request';
export function getArticles(params?: any) { return request.get('/articles', { params }); }
export function getArticle(slug: string) { return request.get(`/articles/${slug}`); }
