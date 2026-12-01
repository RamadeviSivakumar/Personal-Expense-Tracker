import { createContext, useContext, useState } from "react";

import {
  changeUserPassword,
  deleteUserAccount,
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getCurrentUser);

  const register = async (userData) => {
    const created = await registerUser(userData);
    setUser(created);
    return created;
  };

  const login = async (credentials) => {
    const loggedInUser = await loginUser(credentials);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = () => {
    logoutUser();
    setUser(null);
  };

  const updateProfile = async (data) => {
    const updated = await updateUserProfile(user.id, data);
    setUser(updated);
    return updated;
  };

  const changePassword = (current, next) => changeUserPassword(user.id, current, next);

  const deleteAccount = async (password) => {
    await deleteUserAccount(user.id, password);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        register,
        login,
        logout,
        updateProfile,
        changePassword,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
