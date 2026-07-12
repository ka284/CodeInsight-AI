import api from './api';

export const projectService = {
  list:       ()          => api.get('/projects/').then(r => r.data),
  get:        (id)        => api.get(`/projects/${id}/`).then(r => r.data),
  delete:     (id)        => api.delete(`/projects/${id}/`).then(r => r.data),
  files:      (id)        => api.get(`/projects/${id}/files/`).then(r => r.data),
  upload:     (formData)  => api.post('/projects/upload/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data),
  importGitHub: (data)    => api.post('/projects/github/', data).then(r => r.data),
};

export const analysisService = {
  run:    (id)  => api.post(`/analysis/${id}/run/`).then(r => r.data),
  result: (id)  => api.get(`/analysis/${id}/`).then(r => r.data),
};

export const documentationService = {
  generate: (id)  => api.post(`/documentation/${id}/generate/`).then(r => r.data),
  get:      (id)  => api.get(`/documentation/${id}/`).then(r => r.data),
  pdf:      (id)  => api.get(`/documentation/${id}/pdf/`, { responseType: 'blob' }).then(r => r.data),
};

export const chatService = {
  getSessions:  (projectId)              => api.get(`/chat/${projectId}/sessions/`).then(r => r.data),
  createSession:(projectId, data)        => api.post(`/chat/${projectId}/sessions/`, data).then(r => r.data),
  getMessages:  (projectId, sessionId)   => api.get(`/chat/${projectId}/sessions/${sessionId}/messages/`).then(r => r.data),
  sendMessage:  (projectId, sessionId, msg) =>
    api.post(`/chat/${projectId}/sessions/${sessionId}/send/`, { message: msg }).then(r => r.data),
};

export const securityService = {
  scan:   (id)  => api.post(`/security/${id}/scan/`).then(r => r.data),
  report: (id)  => api.get(`/security/${id}/report/`).then(r => r.data),
  pdf:    (id)  => api.get(`/security/${id}/report/pdf/`, { responseType: 'blob' }).then(r => r.data),
};

export const codeReviewService = {
  run:    (id)  => api.post(`/codereview/${id}/run/`).then(r => r.data),
  report: (id)  => api.get(`/codereview/${id}/report/`).then(r => r.data),
  pdf:    (id)  => api.get(`/codereview/${id}/report/pdf/`, { responseType: 'blob' }).then(r => r.data),
};
