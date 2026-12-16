// src/services/api.js
import axios from 'axios';

// Apna Oracle APEX ORDS Base URL yahan lagao (e.g. https://apex.oracle.com/pls/apex/workspace/auth)
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'YOUR_ORDS_API_BASE_URL';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Helper to extract user object & handle ORDS { success: false, message } responses
const handleAuthResponse = (response) => {
  const resData = response.data;

  if (resData && resData.success === false) {
    throw new Error(resData.message || 'Authentication failed.');
  }

  // ORDS returns { success: true, user: { user_id, full_name, ... } }
  // AuthContext expects { data: userObject }
  return {
    data: resData?.user || resData,
  };
};

export const signupUser = async (payload) => {
  try {
    // Endpoint path apne ORDS template ke mutabiq adjust kar lena (e.g., '/signup')
    const response = await api.post('/signup', {
      full_name: payload.full_name,
      email: payload.email,
      username: payload.username,
      password: payload.password,
    });
    return handleAuthResponse(response);
  } catch (error) {
    const serverMsg = error?.response?.data?.message;
    throw new Error(serverMsg || error.message || 'Signup failed.');
  }
};

export const loginUser = async (payload) => {
  try {
    const response = await api.post('/login', {
      email: payload.email,
      password: payload.password,
    });
    return handleAuthResponse(response);
  } catch (error) {
    const serverMsg = error?.response?.data?.message;
    throw new Error(serverMsg || error.message || 'Login failed.');
  }
};

export const googleLoginUser = async (payload) => {
  try {
    const response = await api.post('/google-login', {
      email: payload.email,
      full_name: payload.full_name,
      google_sub: payload.google_sub,
    });
    return handleAuthResponse(response);
  } catch (error) {
    const serverMsg = error?.response?.data?.message;
    throw new Error(serverMsg || error.message || 'Google login failed.');
  }
};

export default api;
