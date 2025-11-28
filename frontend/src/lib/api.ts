import axios from 'axios';
import type { SOW, SOWStatus, StatusHistory, Signatory, Comparison, DashboardStats, UploadResponse } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper to get full URL for files
export const getFileUrl = (path: string | null | undefined): string | null => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_URL}${path}`;
};

// SOW Endpoints
export const uploadSOW = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('pdf', file);
  
  const response = await api.post('/sows/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getSOWs = async (status?: SOWStatus): Promise<SOW[]> => {
  const params = status ? { status } : {};
  const response = await api.get('/sows', { params });
  return response.data;
};

export const getSOW = async (id: string): Promise<SOW> => {
  const response = await api.get(`/sows/${id}`);
  return response.data;
};

export const updateSOWStatus = async (id: string, newStatus: SOWStatus): Promise<{ sow: SOW; history: StatusHistory[] }> => {
  const response = await api.put(`/sows/${id}/status`, { newStatus });
  return response.data;
};

export const getSOWHistory = async (id: string): Promise<StatusHistory[]> => {
  const response = await api.get(`/sows/${id}/history`);
  return response.data;
};

// Alias for consistency
export const getStatusHistory = getSOWHistory;

export const deleteSOW = async (id: string): Promise<void> => {
  await api.delete(`/sows/${id}`);
};

// Expiring SOWs
export const getExpiringSoon = async (days: number = 30): Promise<SOW[]> => {
  const response = await api.get('/sows/expiring/soon', { params: { days } });
  return response.data;
};

// Signatories
export const getSignatories = async (sowId: string): Promise<Signatory[]> => {
  const response = await api.get(`/sows/${sowId}/signatories`);
  return response.data;
};

export const addSignatory = async (sowId: string, signatory: Omit<Signatory, 'id' | 'sow_id' | 'signed_at' | 'status'>): Promise<Signatory> => {
  const response = await api.post(`/sows/${sowId}/signatories`, signatory);
  return response.data;
};

export const updateSignatoryStatus = async (
  sowId: string, 
  signatoryId: string, 
  status: 'Signed' | 'Declined',
  signatureData?: string
): Promise<Signatory> => {
  const response = await api.put(`/sows/${sowId}/signatories/${signatoryId}/sign`, { 
    status,
    signature_data: signatureData 
  });
  return response.data;
};

// Comparison
export const compareSOWs = async (sowId1: string, sowId2: string): Promise<Comparison> => {
  const response = await api.post('/compare', { sowId1, sowId2 });
  return response.data;
};

export const getComparison = async (comparisonId: string): Promise<Comparison> => {
  const response = await api.get(`/compare/${comparisonId}`);
  return response.data;
};

// Dashboard
export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get('/dashboard/stats');
  return response.data;
};

export default api;
