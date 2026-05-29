import request from './request';
export function getPersons(params?: any) { return request.get('/persons', { params }); }
export function getPerson(slug: string) { return request.get(`/persons/${slug}`); }
