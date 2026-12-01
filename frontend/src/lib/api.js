import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000',
  headers: { 'Content-Type': 'application/json' },
  timeout: 180000,
});

function getError(error) {
  return error.response?.data?.detail || error.message || 'Request failed';
}

export const api = {
  repositories: async () => {
    try {
      const { data } = await apiClient.get('/api/repositories');
      return data;
    } catch (e) {
      throw new Error(getError(e));
    }
  },
  addRepository: async (url, branch) => {
    try {
      const { data } = await apiClient.post('/api/repositories', {
        url,
        branch: branch || null,
      });
      return data;
    } catch (e) {
      throw new Error(getError(e));
    }
  },
  deleteRepository: async (id) => {
    try {
      const { data } = await apiClient.delete(`/api/repositories/${id}`);
      return data;
    } catch (e) {
      throw new Error(getError(e));
    }
  },
  chat: async (repo_id, question) => {
    try {
      const { data } = await apiClient.post('/api/chat', { repo_id, question });
      return data;
    } catch (e) {
      throw new Error(getError(e));
    }
  },
};
