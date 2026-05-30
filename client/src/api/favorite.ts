import request from './request';

export function listFavorites() {
  return request.get('/favorites');
}

export function addFavorite(data: { targetType: string; targetId: string }) {
  return request.post('/favorites', data);
}

export function removeFavorite(id: string) {
  return request.delete(`/favorites/${id}`);
}

export function checkFavorite(targetType: string, targetId: string) {
  return request.get('/favorites/check', { params: { targetType, targetId } });
}
