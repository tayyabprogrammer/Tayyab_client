// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, signupUser, googleLoginUser } from '../services/api';

const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  isAdmin: false,
  loading: false,
  login: async () => null,
  signup: async () => null,
  googleLogin: async () => null,
  logout: () => {},
});

const STORAGE_KEY = 'mt_user';

const normalizeUser = (rawUser) => {
  if (!rawUser || typeof rawUser !== 'object') return null;

  const displayName =
    rawUser.full_name ||
    rawUser.name ||
    (rawUser.email ? rawUser.email.split('@')[0] : 'User');

  const role = String(rawUser.user_role || 'USER').toUpperCase();

  return {
    user_id: rawUser.user_id ?? null,
    name: displayName,
    full_name: displayName,
    email: rawUser.email || '',
    username: rawUser.username || '',
    user_role: role,
    avatar_url: rawUser.avatar_url || '',
  };
};

const extractErrorMessage = (err, fallbackMsg) => {
  const resData = err?.response?.data;
  if (typeof resData === 'object' && resData !== null) {
    return resData.message || resData.error || fallbackMsg;
  }
  if (typeof resData === 'string' && !resData.trim().startsWith('<')) {
    try {
      const parsed = JSON.parse(resData);
      if (parsed?.message) return parsed.message;
    } catch {
      return resData;
    }
  }
  return err?.message || fallbackMsg;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(STORAGE_KEY);
      if (savedUser) {
        setUser(normalizeUser(JSON.parse(savedUser)));
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const persistUser = (rawUser) => {
    const normalized = normalizeUser(rawUser);
    if (!normalized) {
      throw new Error('Invalid user data received from server');
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    setUser(normalized);
    return normalized;
  };

  // Supports both login(email, password) and login({ email, password })
  const login = async (emailOrPayload, passwordArg) => {
    try {
      const credentials =
        typeof emailOrPayload === 'object' && emailOrPayload !== null
          ? {
              email: String(emailOrPayload.email || '').trim(),
              password: emailOrPayload.password,
            }
          : {
              email: String(emailOrPayload || '').trim(),
              password: passwordArg,
            };

      const { data } = await loginUser(credentials);
      return persistUser(data);
    } catch (err) {
      throw new Error(extractErrorMessage(err, 'Login failed. Please check your credentials.'));
    }
  };

  // Supports both signup(name, email, password) and signup({ full_name, email, username, password })
  const signup = async (nameOrPayload, emailArg, passwordArg) => {
    try {
      const payload =
        typeof nameOrPayload === 'object' && nameOrPayload !== null
          ? {
              full_name: String(nameOrPayload.full_name || nameOrPayload.name || '').trim(),
              email: String(nameOrPayload.email || '').trim(),
              username: String(
                nameOrPayload.username ||
                  (nameOrPayload.email ? nameOrPayload.email.split('@')[0] : '')
              ).trim(),
              password: nameOrPayload.password,
            }
          : {
              full_name: String(nameOrPayload || '').trim(),
              email: String(emailArg || '').trim(),
              username: String(emailArg || '').trim().split('@')[0],
              password: passwordArg,
            };

      const { data } = await signupUser(payload);
      return persistUser(data);
    } catch (err) {
      throw new Error(extractErrorMessage(err, 'Signup failed. Please try again.'));
    }
  };

  const googleLogin = async ({ email, full_name, google_sub }) => {
    try {
      const { data } = await googleLoginUser({
        email: String(email || '').trim(),
        full_name: String(full_name || '').trim(),
        google_sub,
      });
      return persistUser(data);
    } catch (err) {
      throw new Error(extractErrorMessage(err, 'Google sign-in failed. Please try again.'));
    }
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('adminToken'); // cleanup legacy token if present
    setUser(null);
  };

  const isAuthenticated = Boolean(user);
  const isAdmin = user?.user_role === 'ADMIN';

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isAdmin,
        loading,
        login,
        signup,
        googleLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
