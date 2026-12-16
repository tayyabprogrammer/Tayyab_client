// src/services/api.js
import axios from 'axios';

const APEX_BASE_URL =
  'https://oracleapex.com/ords/tayyab_portfolio/portfolio';
const APEX_PROJECTS_URL = `${APEX_BASE_URL}/projects/`;
const APEX_POSTS_URL = `${APEX_BASE_URL}/posts/`;
const APEX_AUTH_URL = `${APEX_BASE_URL}/auth`;

const PALETTE = ['#00ffff', '#ff00ff', '#44ff88', '#ffff00'];

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Add token to requests
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
    req.headers['x-auth-token'] = token;
  }
  return req;
});

const mapApexProject = (row, idx) => {
  const techList = row.tech_stack
    ? String(row.tech_stack)
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const lowerTech = (row.tech_stack || '').toLowerCase();
  const category =
    lowerTech.includes('ai') ||
    lowerTech.includes('llm') ||
    lowerTech.includes('ml')
      ? 'ai'
      : 'ecommerce';

  return {
    project_id: row.project_id ?? idx + 1,
    title: row.title || 'Untitled Project',
    slug: row.slug || '',
    short_desc: row.short_desc || '',
    description_md: row.description_md || row.short_desc || '',
    tech_stack: row.tech_stack || '',
    techList,
    live_url: row.live_url || '',
    repo_url: row.repo_url || '',
    thumbnail_url: row.thumbnail_url || '',
    is_featured: row.is_featured || 'N',
    sort_order: row.sort_order ?? idx + 1,
    category,
    color: PALETTE[idx % PALETTE.length],
    icon: category === 'ai' ? '🧠' : '🚀',
  };
};

const mapApexBlog = (row, idx = 0) => {
  const tagsList = row.tags
    ? String(row.tags)
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const wordCount = (row.content_md || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const readTime = `${Math.max(1, Math.ceil(wordCount / 200))} min read`;

  return {
    post_id: row.post_id ?? idx + 1,
    title: row.title || 'Untitled Post',
    slug: row.slug || '',
    excerpt: row.excerpt || '',
    content_md: row.content_md || '',
    cover_image_url: row.cover_image_url || '',
    category: (row.category || 'BLOG').toLowerCase(),
    tagsList,
    post_status: row.post_status || 'PUBLISHED',
    published_at: row.published_at || row.created_at || null,
    created_at: row.created_at || row.published_at || null,
    author_name: row.author_name || 'Tayyab Mughal',
    readTime,
    views: 0,
    featured: idx === 0,
    color: PALETTE[idx % PALETTE.length],
    icon: '📝',
  };
};

const parseAuthResponse = (data) => {
  const payload = typeof data === 'string' ? JSON.parse(data) : data;
  if (payload && payload.success === false) {
    throw new Error(payload.message || 'Authentication failed');
  }
  return {
    data: payload?.user || payload,
  };
};

// User & Google Auth (Oracle APEX REST API)
export const signupUser = async ({ full_name, email, username, password }) => {
  const { data } = await axios.post(`${APEX_AUTH_URL}/signup`, {
    full_name,
    email,
    username,
    password,
  });
  return parseAuthResponse(data);
};

export const loginUser = async ({ email, password }) => {
  const { data } = await axios.post(`${APEX_AUTH_URL}/login`, {
    email,
    password,
  });
  return parseAuthResponse(data);
};

export const googleLoginUser = async ({ email, full_name, google_sub }) => {
  const { data } = await axios.post(`${APEX_AUTH_URL}/google`, {
    email,
    full_name,
    google_sub,
  });
  return parseAuthResponse(data);
};

// Admin Auth (fallback / alias to Oracle APEX login)
export const adminLogin = (email, password) => loginUser({ email, password });

// Projects (Oracle APEX REST API)
export const getProjects = async () => {
  const { data } = await axios.get(APEX_PROJECTS_URL);
  const rawItems = Array.isArray(data) ? data : data?.items || [];
  return {
    data: rawItems.map(mapApexProject),
  };
};

export const createProject = (formData) => API.post('/projects', formData);
export const updateProject = (id, formData) =>
  API.put(`/projects/${id}`, formData);
export const deleteProject = (id) => API.delete(`/projects/${id}`);

// Blogs (Oracle APEX REST API)
export const getBlogs = async () => {
  const { data } = await axios.get(APEX_POSTS_URL);
  const rawItems = Array.isArray(data) ? data : data?.items || [];
  return {
    data: rawItems.map((item, idx) => mapApexBlog(item, idx)),
  };
};

export const getBlogById = async (id) => {
  const { data } = await axios.get(`${APEX_POSTS_URL}${id}`);
  const row = data?.post_id ? data : data?.items?.[0];
  return {
    data: row ? mapApexBlog(row, 0) : null,
  };
};

export const createBlog = (formData) => API.post('/blogs', formData);
export const updateBlog = (id, formData) => API.put(`/blogs/${id}`, formData);
export const deleteBlog = (id) => API.delete(`/blogs/${id}`);

// Certificates
export const getCertificates = () => API.get('/certificates');
export const createCertificate = (formData) =>
  API.post('/certificates', formData);
export const updateCertificate = (id, formData) =>
  API.put(`/certificates/${id}`, formData);
export const deleteCertificate = (id) => API.delete(`/certificates/${id}`);

// Contact Messages
export const sendContactMessage = (data) => API.post('/contact', data);
export const getMessages = () => API.get('/contact');
export const markAsRead = (id) => API.put(`/contact/${id}/read`);
export const deleteMessage = (id) => API.delete(`/contact/${id}`);

// Reviews
export const getReviews = () => API.get('/reviews');
export const submitReview = (data) => API.post('/reviews', data);
export const getAllReviews = () => API.get('/reviews/all');
export const approveReview = (id) => API.put(`/reviews/${id}/approve`);
export const deleteReview = (id) => API.delete(`/reviews/${id}`);

export default API;
