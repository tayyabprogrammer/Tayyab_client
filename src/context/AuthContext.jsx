import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext({
  user: null,
  loading: false,
  login: async () => null,
  signup: async () => null,
  logout: () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('mt_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (err) {
      localStorage.removeItem('mt_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    // Yahan apni real API call lagayein (e.g. fetch('/api/login', ...))
    const cleanEmail = email.trim();
    const userData = {
      name: cleanEmail.split('@')[0] || 'User',
      email: cleanEmail,
    };
    localStorage.setItem('mt_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const signup = async (name, email, password) => {
    // Yahan apni real API call lagayein (e.g. fetch('/api/signup', ...))
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const userData = {
      name: cleanName || cleanEmail.split('@')[0] || 'User',
      email: cleanEmail,
    };
    localStorage.setItem('mt_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('mt_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
