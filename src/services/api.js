// src/services/api.js
import axios from 'axios';

const APEX_BASE_URL =
  'https://oracleapex.com/ords/tayyab_portfolio/portfolio';

const APEX_PROJECTS_URL = `${APEX_BASE_URL}/projects/`;
const APEX_POSTS_URL = `${APEX_BASE_URL}/posts/`;
const APEX_CERTIFICATES_URL = `${APEX_BASE_URL}/certificates/`;
const APEX_CONTACT_URL = `${APEX_BASE_URL}/contact/`;
const APEX_REVIEWS_URL = `${APEX_BASE_URL}/reviews/`;
const APEX_AUTH_URL = `${APEX_BASE_URL}/auth`;

const PALETTE = ['#00ffff', '#ff00ff', '#44ff88', '#ffff00'];

// Helper: ORDS response items safely nikalne ke liye
const extractItems = (data) => {
  const payload = typeof data === 'string' ? JSON.parse(data) : data;
  return Array.isArray(payload) ? payload : payload?.items || [];
};

// Helper: Agar FormData aa raha ho (Admin panel se) toh plain JSON object mein convert kare
const normalizePayload = (input) => {
  if (input instanceof FormData) {
    const obj = {};
    input.forEach((value, key) => {
      if (!(value instanceof File)) {
        obj[key] = value;
      }
    });
    return obj;
  }
  return input;
};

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

// ==========================================
// 1. User & Google Auth (As-Is / Untouched)
// ==========================================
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

export const adminLogin = (email, password) => loginUser({ email, password });

// ==========================================
// 2. Projects (Oracle APEX ORDS)
// ==========================================
export const getProjects = async () => {
  const { data } = await axios.get(APEX_PROJECTS_URL);
  return {
    data: extractItems(data).map(mapApexProject),
  };
};

export const createProject = (formData) =>
  axios.post(APEX_PROJECTS_URL, normalizePayload(formData));

export const updateProject = (id, formData) =>
  axios.put(`${APEX_PROJECTS_URL}${id}`, normalizePayload(formData));

export const deleteProject = (id) =>
  axios.delete(`${APEX_PROJECTS_URL}${id}`);

// ==========================================
// 3. Blogs / Posts (Oracle APEX ORDS)
// ==========================================
export const getBlogs = async () => {
  const { data } = await axios.get(APEX_POSTS_URL);
  return {
    data: extractItems(data).map((item, idx) => mapApexBlog(item, idx)),
  };
};

export const getBlogById = async (id) => {
  const { data } = await axios.get(`${APEX_POSTS_URL}${id}`);
  const row = data?.post_id ? data : extractItems(data)[0];
  return {
    data: row ? mapApexBlog(row, 0) : null,
  };
};

export const createBlog = (formData) =>
  axios.post(APEX_POSTS_URL, normalizePayload(formData));

export const updateBlog = (id, formData) =>
  axios.put(`${APEX_POSTS_URL}${id}`, normalizePayload(formData));

export const deleteBlog = (id) =>
  axios.delete(`${APEX_POSTS_URL}${id}`);

// ==========================================
// 4. Certificates (Oracle APEX ORDS)
// ==========================================
export const getCertificates = async () => {
  const { data } = await axios.get(APEX_CERTIFICATES_URL);
  return {
    data: extractItems(data),
  };
};

export const createCertificate = (formData) =>
  axios.post(APEX_CERTIFICATES_URL, normalizePayload(formData));

export const updateCertificate = (id, formData) =>
  axios.put(`${APEX_CERTIFICATES_URL}${id}`, normalizePayload(formData));

export const deleteCertificate = (id) =>
  axios.delete(`${APEX_CERTIFICATES_URL}${id}`);

// ==========================================
// 5. Contact Messages (Oracle APEX ORDS)
// ==========================================
export const sendContactMessage = (payload) =>
  axios.post(APEX_CONTACT_URL, normalizePayload(payload));

export const getMessages = async () => {
  const { data } = await axios.get(APEX_CONTACT_URL);
  return {
    data: extractItems(data),
  };
};

export const markAsRead = (id) =>
  axios.put(`${APEX_CONTACT_URL}${id}`, { is_read: 'Y' });

export const deleteMessage = (id) =>
  axios.delete(`${APEX_CONTACT_URL}${id}`);

// ==========================================
// 6. Reviews (Oracle APEX ORDS)
// ==========================================
export const getReviews = async () => {
  const { data } = await axios.get(APEX_REVIEWS_URL);
  return {
    data: extractItems(data),
  };
};

export const submitReview = (payload) =>
  axios.post(APEX_REVIEWS_URL, normalizePayload(payload));

export const getAllReviews = async () => {
  const { data } = await axios.get(`${APEX_REVIEWS_URL}all`);
  return {
    data: extractItems(data),
  };
};

export const approveReview = (id) =>
  axios.put(`${APEX_REVIEWS_URL}${id}`, { is_approved: 'Y' });

export const deleteReview = (id) =>
  axios.delete(`${APEX_REVIEWS_URL}${id}`);
