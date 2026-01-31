import axios, { AxiosError, AxiosInstance } from 'axios';
import type { ApiResponse } from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor - add auth token
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('splitz_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Response interceptor - handle errors
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiResponse>) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('splitz_token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Generic request methods
  async get<T>(url: string, params?: object): Promise<T> {
    const response = await this.client.get<ApiResponse<T>>(url, { params });
    if (!response.data.success) {
      throw new Error(response.data.error || 'Request failed');
    }
    return response.data.data as T;
  }

  async post<T>(url: string, data?: object): Promise<T> {
    const response = await this.client.post<ApiResponse<T>>(url, data);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Request failed');
    }
    return response.data.data as T;
  }

  async put<T>(url: string, data?: object): Promise<T> {
    const response = await this.client.put<ApiResponse<T>>(url, data);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Request failed');
    }
    return response.data.data as T;
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete<ApiResponse<T>>(url);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Request failed');
    }
    return response.data.data as T;
  }

  // Auth endpoints
  auth = {
    register: (data: { phone: string; username: string; displayName: string }) =>
      this.post<{ user: any; token: string }>('/auth/register', data),
    login: (phone: string) =>
      this.post<{ user: any; token: string }>('/auth/login', { phone }),
    verify: () => this.get<{ user: any; valid: boolean }>('/auth/verify'),
  };

  // User endpoints
  users = {
    getMe: () => this.get<any>('/users/me'),
    updateMe: (data: object) => this.put<any>('/users/me', data),
    getBalance: () => this.get<any>('/users/me/balance'),
    getFriends: () => this.get<any[]>('/users/me/friends'),
    getFriendBalances: () => this.get<any[]>('/users/me/friend-balances'),
    search: (q: string) => this.get<any[]>('/users/search', { q }),
    addFriend: (friendId: string) => this.post<any>('/users/friends', { friendId }),
    getById: (id: string) => this.get<any>(`/users/${id}`),
  };

  // Group endpoints
  groups = {
    create: (data: object) => this.post<any>('/groups', data),
    getAll: () => this.get<any[]>('/groups'),
    getById: (id: string) => this.get<any>(`/groups/${id}`),
    update: (id: string, data: object) => this.put<any>(`/groups/${id}`, data),
    delete: (id: string) => this.delete<any>(`/groups/${id}`),
    addMember: (id: string, memberId: string) =>
      this.post<any>(`/groups/${id}/members`, { memberId }),
    removeMember: (id: string, memberId: string) =>
      this.delete<any>(`/groups/${id}/members/${memberId}`),
    getBalances: (id: string) => this.get<any[]>(`/groups/${id}/balances`),
    getSimplifiedDebts: (id: string) => this.get<any[]>(`/groups/${id}/simplified-debts`),
  };

  // Expense endpoints
  expenses = {
    create: (data: object) => this.post<any>('/expenses', data),
    getAll: (params?: object) => this.get<any[]>('/expenses', params),
    getById: (id: string) => this.get<any>(`/expenses/${id}`),
    update: (id: string, data: object) => this.put<any>(`/expenses/${id}`, data),
    delete: (id: string) => this.delete<any>(`/expenses/${id}`),
    settleSplit: (expenseId: string, userId: string) =>
      this.post<any>(`/expenses/${expenseId}/splits/${userId}/settle`),
    getCategories: () => this.get<any[]>('/expenses/categories'),
    getByGroup: (groupId: string, params?: object) =>
      this.get<any[]>(`/groups/${groupId}/expenses`, params),
  };

  // Transaction endpoints
  transactions = {
    create: (data: object) => this.post<any>('/transactions', data),
    getAll: (params?: object) => this.get<any[]>('/transactions', params),
    getById: (id: string) => this.get<any>(`/transactions/${id}`),
    settle: (id: string, referenceId?: string) =>
      this.post<any>(`/transactions/${id}/settle`, { referenceId }),
    cancel: (id: string) => this.post<any>(`/transactions/${id}/cancel`),
  };
}

export const api = new ApiService();
export default api;
