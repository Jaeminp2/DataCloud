import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000',
});

export const getProjects = () => api.get('/projects/');
export const createProject = (data) => api.post('/projects/', data);
export const getProject = (id) => api.get(`/projects/${id}`);
export const updateProjectAttributes = (id, attributes) => api.put(`/projects/${id}/attributes`, attributes);
export const getRecords = (projectId) => api.get(`/projects/${projectId}/records/`);
export const createRecord = (projectId, data) => api.post(`/projects/${projectId}/records/`, data);

export default api;
