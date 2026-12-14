import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

// API base URL - points to Next.js backend
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Token storage
let accessToken: string | null = localStorage.getItem("accessToken");
let refreshToken: string | null = localStorage.getItem("refreshToken");
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request interceptor - add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor - handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // If 401 and not already retrying
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Wait for refresh to complete
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Try to refresh the token
        if (refreshToken) {
          const response = await axios.post(`${API_URL}/api/auth/refresh`, {
            refreshToken,
          });

          const { accessToken: newAccessToken } = response.data;
          accessToken = newAccessToken;
          localStorage.setItem("accessToken", newAccessToken);

          processQueue(null, newAccessToken);
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        processQueue(refreshError as Error, null);
        // Clear tokens and redirect to login
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        accessToken = null;
        refreshToken = null;
        window.location.href = "/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

// Auth API functions
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    username: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: "user" | "manager" | "admin";
    status?: string;
  };
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  confirmPassword?: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  gender?: "male" | "female" | "other";
  nationality?: string;
  passportNumber?: string;
  phoneNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  role?: "admin" | "user";
}

export interface User {
  id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  passportNumber?: string;
  phoneNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  status: string;
  role: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: "user" | "manager" | "admin";
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  passportNumber?: string;
  phoneNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  status?: string;
  lastLogin?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const authApi = {
  login: async (username: string, password: string): Promise<LoginResponse> => {
    try {
      const response = await api.post<LoginResponse>("/api/auth/login", {
        username,
        password,
      });

      // Store tokens
      accessToken = response.data.accessToken;
      refreshToken = response.data.refreshToken;
      localStorage.setItem("accessToken", response.data.accessToken);
      localStorage.setItem("refreshToken", response.data.refreshToken);

      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.error || error.message || "Login failed";
        throw new Error(message);
      }
      throw error;
    }
  },

  logout: async (): Promise<void> => {
    try {
      await api.post("/api/auth/logout", {
        refreshToken,
      });
    } finally {
      // Clear tokens regardless of API response
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      accessToken = null;
      refreshToken = null;
    }
  },

  getCurrentUser: async (): Promise<AuthUser> => {
    const response = await api.get<AuthUser>("/api/auth/me");
    return response.data;
  },

  refresh: async (): Promise<LoginResponse> => {
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const response = await api.post<LoginResponse>("/api/auth/refresh", {
      refreshToken,
    });

    // Store new tokens
    accessToken = response.data.accessToken;
    refreshToken = response.data.refreshToken;
    localStorage.setItem("accessToken", response.data.accessToken);
    localStorage.setItem("refreshToken", response.data.refreshToken);

    return response.data;
  },

  register: async (
    data: RegisterData,
  ): Promise<{ message: string; user: Partial<AuthUser> }> => {
    const response = await api.post<{
      message: string;
      user: Partial<AuthUser>;
    }>("/api/auth/register", data);
    return response.data;
  },
};

// User management API
export const userApi = {
  getAllUsers: async (): Promise<{ users: User[] }> => {
    const response = await api.get<{ users: User[] }>("/api/users");
    return response.data;
  },

  updateUser: async (
    userId: string,
    data: { status?: string; role?: string; isActive?: boolean },
  ): Promise<{ message: string; user: Partial<User> }> => {
    const response = await api.patch<{ message: string; user: Partial<User> }>(
      "/api/users",
      {
        userId,
        ...data,
      },
    );
    return response.data;
  },

  deleteUser: async (userId: string): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>("/api/users", {
      data: { userId },
    });
    return response.data;
  },
};

// Company API functions
export interface Company {
  id: string;
  name: string;
  address?: string;
  registrationNumber?: string;
  phone?: string;
  email?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export const companyApi = {
  getAllCompanies: async (): Promise<{ companies: Company[] }> => {
    const response = await api.get<{ companies: Company[] }>("/api/companies");
    return response.data;
  },

  createCompany: async (
    data: Omit<Company, "id" | "createdAt" | "updatedAt">,
  ): Promise<{ message: string; company: Company }> => {
    const response = await api.post<{ message: string; company: Company }>(
      "/api/companies",
      data,
    );
    return response.data;
  },

  updateCompany: async (
    companyId: string,
    data: Partial<Omit<Company, "id" | "createdAt" | "updatedAt">>,
  ): Promise<{ message: string; company: Company }> => {
    const response = await api.patch<{ message: string; company: Company }>(
      "/api/companies",
      { companyId, ...data },
    );
    return response.data;
  },

  deleteCompany: async (companyId: string): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>("/api/companies", {
      data: { companyId },
    });
    return response.data;
  },
};

// Audit Logs API
export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  user?: {
    id: string;
    username: string;
    email: string;
    role: string;
  };
}

export interface AuditLogsResponse {
  logs: AuditLog[];
  total: number;
}

export const auditApi = {
  getAuditLogs: async (params?: {
    userId?: string;
    action?: string;
    resource?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
  }): Promise<AuditLogsResponse> => {
    const response = await api.get<AuditLogsResponse>("/api/audit-logs", {
      params,
    });
    return response.data;
  },
};

// NRC Process API functions
export interface NRCProcess {
  id: string;
  applicantName: string;
  nrcNumber?: string;
  fatherName?: string;
  birthDate?: string;
  gender?: string;
  nationality?: string;
  address?: string;
  status: string;
  remarks?: string;
  companyId?: string;
  company?: Company;
  createdAt: string;
  updatedAt: string;
}

export const nrcProcessApi = {
  getAllProcesses: async (
    status?: string,
    companyId?: string,
  ): Promise<{ nrcProcesses: NRCProcess[] }> => {
    const params = new URLSearchParams();
    if (status) params.append("status", status);
    if (companyId) params.append("companyId", companyId);
    const queryString = params.toString();
    const url = queryString
      ? `/api/nrc-processes?${queryString}`
      : "/api/nrc-processes";
    const response = await api.get<{ nrcProcesses: NRCProcess[] }>(url);
    return response.data;
  },

  createProcess: async (
    data: Omit<NRCProcess, "id" | "createdAt" | "updatedAt" | "company">,
  ): Promise<{ message: string; nrcProcess: NRCProcess }> => {
    const response = await api.post<{
      message: string;
      nrcProcess: NRCProcess;
    }>("/api/nrc-processes", data);
    return response.data;
  },

  updateProcess: async (
    nrcProcessId: string,
    data: Partial<
      Omit<NRCProcess, "id" | "createdAt" | "updatedAt" | "company">
    >,
  ): Promise<{ message: string; nrcProcess: NRCProcess }> => {
    const response = await api.patch<{
      message: string;
      nrcProcess: NRCProcess;
    }>("/api/nrc-processes", { nrcProcessId, ...data });
    return response.data;
  },

  deleteProcess: async (nrcProcessId: string): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(
      "/api/nrc-processes",
      {
        data: { nrcProcessId },
      },
    );
    return response.data;
  },
};

// Dashboard Stats API
export interface DashboardStats {
  totalUsers: number;
  totalCompanies: number;
  totalNRCProcesses: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
  recentProcesses: NRCProcess[];
}

export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await api.get<DashboardStats>("/api/dashboard/stats");
    return response.data;
  },
};

export default api;
