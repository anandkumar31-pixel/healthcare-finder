import { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

const USERS_KEY = 'hf_users';
const SESSION_KEY = 'hf_session';

function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '{}'); }
  catch { return {}; }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const s = localStorage.getItem(SESSION_KEY);
      if (!s) return null;
      const session = JSON.parse(s);
      const users = getUsers();
      return users[session.email] ? session : null;
    } catch { return null; }
  });

  const signup = useCallback((name, email, password) => {
    const users = getUsers();
    if (users[email]) return { error: 'An account with this email already exists.' };
    users[email] = { name, email, password, favourites: [], createdAt: Date.now() };
    saveUsers(users);
    const session = { name, email };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setUser(session);
    return { success: true };
  }, []);

  const login = useCallback((email, password) => {
    const users = getUsers();
    const u = users[email];
    if (!u) return { error: 'No account found with this email.' };
    if (u.password !== password) return { error: 'Incorrect password.' };
    const session = { name: u.name, email };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setUser(session);
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const getFavourites = useCallback(() => {
    if (!user) return [];
    const users = getUsers();
    return users[user.email]?.favourites || [];
  }, [user]);

  const toggleFavourite = useCallback((provider) => {
    if (!user) return;
    const users = getUsers();
    const u = users[user.email];
    if (!u) return;
    const idx = u.favourites.findIndex((f) => f.id === provider.id);
    if (idx >= 0) {
      u.favourites.splice(idx, 1);
    } else {
      u.favourites.push({ ...provider, savedAt: Date.now() });
    }
    saveUsers(users);
    // trigger re-render
    setUser((prev) => ({ ...prev }));
  }, [user]);

  const isFavourite = useCallback((id) => {
    if (!user) return false;
    const users = getUsers();
    return (users[user.email]?.favourites || []).some((f) => f.id === id);
  }, [user]);

  const updateProfile = useCallback((name) => {
    if (!user) return;
    const users = getUsers();
    if (!users[user.email]) return;
    users[user.email].name = name;
    saveUsers(users);
    const session = { ...user, name };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setUser(session);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, getFavourites, toggleFavourite, isFavourite, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
