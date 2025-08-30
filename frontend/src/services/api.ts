import axios from 'axios';
import { Well, DrillingDataPoint, UploadResponse } from '../types';

// Get API URL from runtime config or environment variable or fallback
const getRuntimeConfig = () => {
  return (window as any).RUNTIME_CONFIG || {};
};

const API_BASE_URL = getRuntimeConfig().API_URL || 
                    process.env.REACT_APP_API_URL || 
                    'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const wellService = {
  getAllWells: async (): Promise<Well[]> => {
    const response = await api.get('/wells');
    return response.data;
  },

  getWellById: async (id: string): Promise<Well> => {
    const response = await api.get(`/wells/${id}`);
    return response.data;
  },
};

export const drillingDataService = {
  uploadFile: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getDrillingData: async (): Promise<DrillingDataPoint[]> => {
    const response = await api.get('/drilling-data');
    return response.data;
  },
};

export const chatService = {
  sendMessage: async (message: string): Promise<string> => {
    const response = await api.post('/chat', { message });
    return response.data.response;
  },
};
