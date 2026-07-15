const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export type Transaction = {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  note?: string | null;
  date: string;
  mood: string;
  createdAt: string;
};

export type TimelineResponse = {
  timeline: { date: string; balance: number }[];
  currentBalance: number;
};

export type WhatIfHypothetical = {
  label: string;
  amount: number;
  type: 'income' | 'expense';
  frequency: 'once' | 'weekly' | 'monthly';
  startOffsetDays: number;
};

export type WhatIfResponse = {
  startingBalance: number;
  projection: { date: string; balance: number; events: string[] }[];
};

export type Budget = {
  id: string;
  category: string;
  monthlyLimit: number;
  spent: number;
};

export type Profile = {
  id: string;
  email: string;
  name: string;
  monthlySafetyBuffer: number;
};

export type AdvisorVerdict = 'Go for it!' | 'Wait a bit' | 'Strictly avoid';
export type AdvisorResponse = { verdict: AdvisorVerdict; message: string };
export type ScannedReceipt = {
  amount: number | null;
  date: string | null;
  note: string | null;
  category: string | null;
};

// Returned by /auth/register now that email verification is required before
// a session is issued (no accessToken until the OTP is verified).
export type RegisterResponse = { requiresVerification: true; email: string };
export type AuthResponse = { accessToken: string; user: { id: string; email: string; name: string } };

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    let message = res.statusText;
    try {
      const body = await res.json();
      message = Array.isArray(body.message) ? body.message.join(', ') : body.message || message;
    } catch {
      /* ignore parse errors */
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  register: (email: string, password: string, name: string) =>
    request<RegisterResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    }),
  verifyOtp: (email: string, otp: string) =>
    request<AuthResponse>('/auth/verify-otp', { method: 'POST', body: JSON.stringify({ email, otp }) }),
  resendOtp: (email: string) =>
    request<{ sent: boolean }>('/auth/resend-otp', { method: 'POST', body: JSON.stringify({ email }) }),
  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  forgotPassword: (email: string) =>
    request<{ sent: boolean }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (email: string, code: string, newPassword: string) =>
    request<{ success: boolean }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, code, newPassword }),
    }),

  getTransactions: (token: string) => request<Transaction[]>('/transactions', {}, token),
  createTransaction: (token: string, data: Omit<Transaction, 'id' | 'mood' | 'createdAt'>) =>
    request<Transaction>('/transactions', { method: 'POST', body: JSON.stringify(data) }, token),
  updateTransaction: (
    token: string,
    id: string,
    data: Partial<Omit<Transaction, 'id' | 'mood' | 'createdAt'>>,
  ) => request<Transaction>(`/transactions/${id}`, { method: 'PATCH', body: JSON.stringify(data) }, token),
  deleteTransaction: (token: string, id: string) =>
    request<{ deleted: boolean }>(`/transactions/${id}`, { method: 'DELETE' }, token),

  getTimeline: (token: string, days = 90) =>
    request<TimelineResponse>(`/analytics/timeline?days=${days}`, {}, token),
  whatIf: (token: string, horizonDays: number, hypotheticals: WhatIfHypothetical[]) =>
    request<WhatIfResponse>(
      '/analytics/whatif',
      { method: 'POST', body: JSON.stringify({ horizonDays, hypotheticals }) },
      token,
    ),

  getBudgets: (token: string) => request<Budget[]>('/budgets', {}, token),
  upsertBudget: (token: string, category: string, monthlyLimit: number) =>
    request<Budget>('/budgets', { method: 'POST', body: JSON.stringify({ category, monthlyLimit }) }, token),
  deleteBudget: (token: string, id: string) =>
    request<{ deleted: boolean }>(`/budgets/${id}`, { method: 'DELETE' }, token),

  getProfile: (token: string) => request<Profile>('/users/me', {}, token),
  updateProfile: (token: string, data: Partial<Pick<Profile, 'name' | 'monthlySafetyBuffer'>>) =>
    request<Profile>('/users/me', { method: 'PATCH', body: JSON.stringify(data) }, token),

  // Feature 1: AI "Guilt-Free" Expense Advisor
  askAdvisor: (token: string, itemName: string, price: number) =>
    request<AdvisorResponse>(
      '/ai/advisor',
      { method: 'POST', body: JSON.stringify({ itemName, price }) },
      token,
    ),
  // Feature 2: Smart OCR Receipt Scanner
  scanReceipt: (token: string, imageBase64: string, mimeType: string) =>
    request<ScannedReceipt>(
      '/ai/scan-receipt',
      { method: 'POST', body: JSON.stringify({ imageBase64, mimeType }) },
      token,
    ),
};

export { ApiError };