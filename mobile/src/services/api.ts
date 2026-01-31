import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3001/api' 
  : 'https://your-production-api.com/api';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(async (config) => {
      const token = await AsyncStorage.getItem('splitz_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  // Generic methods
  async get<T>(url: string, params?: object): Promise<T> {
    const response = await this.client.get(url, { params });
    if (!response.data.success) {
      throw new Error(response.data.error || 'Request failed');
    }
    return response.data.data;
  }

  async post<T>(url: string, data?: object): Promise<T> {
    const response = await this.client.post(url, data);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Request failed');
    }
    return response.data.data;
  }

  async put<T>(url: string, data?: object): Promise<T> {
    const response = await this.client.put(url, data);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Request failed');
    }
    return response.data.data;
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete(url);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Request failed');
    }
    return response.data.data;
  }

  // Auth
  auth = {
    register: (data: { phone: string; username: string; displayName: string }) =>
      this.post<{ user: any; token: string }>('/auth/register', data),
    login: (phone: string) =>
      this.post<{ user: any; token: string }>('/auth/login', { phone }),
  };

  // Users
  users = {
    getMe: () => this.get<any>('/users/me'),
    updateMe: (data: object) => this.put<any>('/users/me', data),
    getBalance: () => this.get<any>('/users/me/balance'),
    getFriends: () => this.get<any[]>('/users/me/friends'),
  };

  // Groups
  groups = {
    create: (data: object) => this.post<any>('/groups', data),
    getAll: () => this.get<any[]>('/groups'),
    getById: (id: string) => this.get<any>(`/groups/${id}`),
  };

  // Expenses
  expenses = {
    create: (data: object) => this.post<any>('/expenses', data),
    getAll: (params?: object) => this.get<any[]>('/expenses', params),
    settleSplit: (expenseId: string, userId: string) =>
      this.post<any>(`/expenses/${expenseId}/splits/${userId}/settle`),
  };

  // Transactions
  transactions = {
    create: (data: object) => this.post<any>('/transactions', data),
    getAll: (params?: object) => this.get<any[]>('/transactions', params),
  };
}

export const api = new ApiService();
export default api;
