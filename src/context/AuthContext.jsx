
import { createContext, useContext, useState } from "react";

// 1. Create Context
const AuthContext = createContext(null);

// 2. Create Provider
export const AuthProvider = ({ children }) => {

    // Check whether the user is already logged in
    const [isLoggedIn, setIsLoggedIn] = useState(() => {
        return localStorage.getItem("isLoggedIn") === "true";
    });

    // Retrieve saved user information
    const [user, setUser] = useState(() => {
      const savedUser = localStorage.getItem("authUser");
      if (!savedUser) return null;
      try {
          return JSON.parse(savedUser);
      } catch {
          return null;
      }
    });

    // Login function
    const login = (userData=null) => {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("authUser", JSON.stringify(userData));

        setIsLoggedIn(true);
        setUser(userData);
    };

    // Logout function
    const logout = () => {
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("authUser");

        setIsLoggedIn(false);
        setUser(null);
    };

    // Share everything with child components
    return (
        <AuthContext.Provider
            value={{ isLoggedIn, user, login, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// 3. Custom hook
export function useAuth() {
    return useContext(AuthContext);
}
