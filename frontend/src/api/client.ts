import axios, { AxiosError } from 'axios';
import type { ApiErrorBody } from '../types';

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

export const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ruta_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ruta_token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export function extractErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as ApiErrorBody | undefined;
    if (data) {
      if (data.error) return data.error;
      const firstFieldError = Object.values(data).find(Boolean);
      if (firstFieldError) return firstFieldError;
    }
    if (err.message) return err.message;
  }
  return 'Ocurrió un error inesperado.';
}
