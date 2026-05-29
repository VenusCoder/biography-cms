import request from './request';

export function getPersons(params: any) { return request.get('/persons', { params }); }
export function getPerson(slug: string) { return request.get(`/persons/${slug}`); }
export function createPerson(data: any) { return request.post('/persons', data); }
export function updatePerson(id: string, data: any) { return request.put(`/persons/${id}`, data); }
export function deletePerson(id: string) { return request.delete(`/persons/${id}`); }
