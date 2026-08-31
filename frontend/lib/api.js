import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({ baseURL: API_URL });

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("dw_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On 401, clear token and redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("dw_token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// Auth
export const register = (data) => api.post("/auth/register", data);
export const login = (email, password) => {
  const form = new URLSearchParams();
  form.append("username", email);
  form.append("password", password);
  return api.post("/auth/login", form, { headers: { "Content-Type": "application/x-www-form-urlencoded" } });
};
export const getMe = () => api.get("/auth/me");
export const respondToPing = () => api.post("/auth/ping/respond");
export const emergencyAbort = (code) => api.post(`/auth/abort?abort_code=${code}`);

// Will
export const getWillStatus = () => api.get("/will/status");
export const updateWillSettings = (freq) => api.put(`/will/settings?ping_frequency=${freq}`);

// Dashboard
export const getDashboardStats = () => api.get("/dashboard/stats");
export const getActivityLog = (limit = 20) => api.get(`/activity/?limit=${limit}`);

// Assets
export const getAssets = () => api.get("/assets/");
export const createAsset = (data) => api.post("/assets/", data);
export const updateAsset = (id, data) => api.put(`/assets/${id}`, data);
export const deleteAsset = (id) => api.delete(`/assets/${id}`);

// Vault
export const getVaultItems = () => api.get("/vault/");
export const getVaultItem = (id) => api.get(`/vault/${id}`);
export const createVaultItem = (data) => api.post("/vault/", data);
export const updateVaultItem = (id, data) => api.put(`/vault/${id}`, data);
export const deleteVaultItem = (id) => api.delete(`/vault/${id}`);

// Rules
export const getRules = () => api.get("/rules/");
export const createRule = (data) => api.post("/rules/", data);
export const updateRule = (id, data) => api.put(`/rules/${id}`, data);
export const deleteRule = (id) => api.delete(`/rules/${id}`);

// Contacts
export const getContacts = () => api.get("/contacts/");
export const addContact = (data) => api.post("/contacts/", data);
export const removeContact = (id) => api.delete(`/contacts/${id}`);

// AI
export const generateLetter = (data) => api.post("/ai/generate-letter", data);
// Save a generated letter as an encrypted vault item linked to a recipient contact
export const saveLetter = (data) => api.post("/ai/save-letter", data);

// Time Capsule
export const getTimeCapsules = () => api.get("/timecapsule/");
export const createTimeCapsule = (data) => api.post("/timecapsule/", data);
export const openTimeCapsule = (id) => api.get(`/timecapsule/${id}`);
export const deleteTimeCapsule = (id) => api.delete(`/timecapsule/${id}`);

// Personal Memories / Notes
export const getMemories = (category) => api.get(`/memories/${category ? `?category=${category}` : ""}`);
export const createMemory = (data) => api.post("/memories/", data);
export const getMemory = (id) => api.get(`/memories/${id}`);
export const updateMemory = (id, data) => api.put(`/memories/${id}`, data);
export const deleteMemory = (id) => api.delete(`/memories/${id}`);
export const searchMemories = (query) => api.get(`/memories/search/${encodeURIComponent(query)}`);
export const aiRecall = (question) => api.post(`/memories/ai-recall?question=${encodeURIComponent(question)}`);
