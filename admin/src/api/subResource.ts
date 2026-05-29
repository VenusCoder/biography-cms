import request from './request';

const endpoints: Record<string, string> = {
  timeline: 'timeline', works: 'works', albums: 'albums', family: 'family',
  footprints: 'footprints', 'history-events': 'history-events',
  reflections: 'reflections', 'life-stages': 'life-stages', quotes: 'quotes', messages: 'messages',
};

export function getSubResources(personId: string, type: string, params?: any) {
  return request.get(`/persons/${personId}/${endpoints[type]}`, { params });
}
export function createSubResource(personId: string, type: string, data: any) {
  return request.post(`/persons/${personId}/${endpoints[type]}`, data);
}
export function updateSubResource(type: string, id: string, data: any) {
  return request.put(`/${endpoints[type]}/${id}`, data);
}
export function deleteSubResource(type: string, id: string) {
  return request.delete(`/${endpoints[type]}/${id}`);
}
