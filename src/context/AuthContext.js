import React, { createContext, useState, useEffect } from 'react';
import axios from "axios";
// Create the AuthContext
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const storedAuth = localStorage.getItem('auth');
    return storedAuth ? JSON.parse(storedAuth) : null;
  });

  // Login function
  const login = (userData) => {
    setAuth(userData);
    localStorage.setItem("auth", JSON.stringify(userData));
  };

  // Logout function
    const logout = async () => {
    const auth = JSON.parse(localStorage.getItem("auth"));
    console.log("auth:",auth)
    try {
      // Include the access token in the Authorization header
      const config = {
        headers: {
          Authorization: `Bearer ${auth.access}`, // Send access token
        },
      };
    if (auth?.refresh) {
      try {
        // Notify the backend to invalidate the refresh token
        await axios.post('http://localhost:8000/api/logout/', { refresh_token: auth.refresh }, config);
  
        // Clear the frontend auth state
        setAuth(null);
        localStorage.removeItem("auth");
      } catch (error) {
        console.error("Error during logout:", error.response?.data || error.message);
      }
    } else {
      console.warn("No refresh token found during logout.");
    }
  }catch (error) {
    console.error("Error during logout access ", error.response?.data || error.message);
  }
  };
  

  const refreshToken = async () => {
    if (!auth) return;

    try {
      const response = await fetch('http://127.0.0.1:8000/api/token/refresh/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: auth.refresh }),
      });

      if (response.ok) {
        const data = await response.json();
        const updatedTokens = { ...auth, access: data.access };
        login(updatedTokens); // Update tokens
      } else {
        logout(); // Logout if refresh fails
      }
    } catch (error) {
      console.error('Error refreshing token:', error);
      logout();
    }
  };

 
  // Automatically refresh token based on expiry
  useEffect(() => {
    if (!auth) return;

    // Decode JWT to find its expiration
    const jwtDecode = (token) => {
      try {
        return JSON.parse(atob(token.split(".")[1]));
      } catch (e) {
        return null;
      }
    };

    const accessPayload = jwtDecode(auth.access);
    if (!accessPayload?.exp) return;

    const expirationTime = accessPayload.exp * 1000 - Date.now(); // Time until expiration in ms

    // Schedule refresh just before the token expires
    const timeout = setTimeout(refreshToken, Math.max(0, expirationTime - 60000)); // 1 min before expiry
    return () => clearTimeout(timeout);
  }, [auth]);

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
