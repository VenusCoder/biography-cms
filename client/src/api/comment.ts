import request from './request';

export function listComments(targetType: string, targetId: string) {
  return request.get('/comments', { params: { targetType, targetId } });
}

export function createComment(data: { targetType: string; targetId: string; content: string }) {
  return request.post('/comments', data);
}

export function deleteComment(id: string) {
  return request.delete(`/comments/${id}`);
}
