// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, signupUser, googleLoginUser } from '../services/api';

const AuthContext = createContext({
  user: null,
  loading: false,
  login: async () => null,
  signup: async () => null,
  googleLogin: async () => null,
  logout: () => {},
});

const STORAGE_KEY = 'mt_user';

const normalizeUser = (rawUser) => {
  if (!rawUser) return null;
  const displayName =
    rawUser.full_name ||
    rawUser.name ||
    (rawUser.email ? rawUser.email.split('@')[0] : 'User');

  return {
    user_id: rawUser.user_id,
    name: displayName,
    full_name: displayName,
    email: rawUser.email || '',
    username: rawUser.username || '',
    user_role: rawUser.user_role || 'USER',
  };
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
    } catch (err) {
      localStorage.removeItem(STORAGE_KEY);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const persistUser = (rawUser) => {
    const normalized = normalizeUser(rawUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    setUser(normalized);
    return normalized;
  };

  const login = async (email, password) => {
    const { data } = await loginUser({
      email: email.trim(),
      password,
    });
    return persistUser(data);
  };

  // Supports both signup(name, email, password) and signup({ full_name, email, username, password })
  const signup = async (nameOrPayload, emailArg, passwordArg) => {
    const payload =
      typeof nameOrPayload === 'object' && nameOrPayload !== null
        ? {
            full_name: (nameOrPayload.full_name || nameOrPayload.name || '').trim(),
            email: (nameOrPayload.email || '').trim(),
            username: (nameOrPayload.username || '').trim(),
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
  };

  const googleLogin = async ({ email, full_name, google_sub }) => {
    const { data } = await googleLoginUser({
      email: String(email || '').trim(),
      full_name: String(full_name || '').trim(),
      google_sub,
    });
    return persistUser(data);
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, signup, googleLogin, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
