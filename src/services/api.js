// src/services/api.js
import axios from 'axios';

const APEX_PROJECTS_URL =
  'https://oracleapex.com/ords/tayyab_portfolio/portfolio/projects/';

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

// Admin Auth
export const adminLogin = (email, password) =>
  API.post('/admin/login', { email, password });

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

// Blogs
export const getBlogs = () => API.get('/blogs');
export const createBlog = (formData) => API.post('/blogs', formData);
export const updateBlog = (id, formData) => API.put(`/blogs/${id}`, formData);
export const deleteBlog = (id) => API.delete(`/blogs/${id}`);
export const getBlogById = (id) => API.get(`/blogs/${id}`);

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
