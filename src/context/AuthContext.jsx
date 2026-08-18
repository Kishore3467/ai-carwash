import React, { createContext, useState, useEffect } from "react";
import api from "../services/api";
export const AuthContext = createContext();



// ✅ Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  // ✅ Public routes that don't require authentication
  const publicRoutes = [
    '/',
    '/login',
    '/register',
    '/services',
    '/pricing',
    '/partner/register',
    '/payment/success',
    '/payment/cancel'
  ];

  // ✅ Check if current path is public
  const isPublicRoute = (path) => {
    return publicRoutes.some(route => path === route);
  };

  // ✅ Check if route starts with any public route (for nested routes)
const isPublicRoutePrefix = (path) => {
  return publicRoutes.some(route => {
    if (route === "/") return path === "/";
    return path.startsWith(route);
  });
};

  // ✅ Update current path on location change
  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    // Listen for popstate events (back/forward)
    window.addEventListener('popstate', handleLocationChange);
    
    // Monkey patch pushState and replaceState to detect route changes
    const originalPushState = window.history.pushState;
    const originalReplaceState = window.history.replaceState;

    window.history.pushState = function(...args) {
      originalPushState.apply(this, args);
      handleLocationChange();
    };

    window.history.replaceState = function(...args) {
      originalReplaceState.apply(this, args);
      handleLocationChange();
    };

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.history.pushState = originalPushState;
      window.history.replaceState = originalReplaceState;
    };
  }, []);

  useEffect(() => {
    // ✅ Check sessionStorage on mount
    const storedToken = sessionStorage.getItem('authToken');
    const storedUser = sessionStorage.getItem('user');
    const storedRole = sessionStorage.getItem('userRole');
    
    if (storedToken && storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(userData);
        setIsAuthenticated(true);
api.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
        console.log('✅ Session restored from sessionStorage');
      } catch (error) {
        console.error('Error restoring session:', error);
        sessionStorage.clear();
      }
    }
    
    // ✅ Only check auth if NOT on public route
    const currentPath = window.location.pathname;
    if (!isPublicRoute(currentPath) && !isPublicRoutePrefix(currentPath)) {
      checkAuth();
    } else {
      console.log('📍 On public route, skipping auth check:', currentPath);
      setLoading(false);
    }
  }, []);

  // ✅ Re-check when path changes
  useEffect(() => {
    if (!isPublicRoute(currentPath) && !isPublicRoutePrefix(currentPath)) {
      // Only check if we have a token
      const storedToken = sessionStorage.getItem('authToken');
      if (storedToken) {
        checkAuth();
      } else {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, [currentPath]);

  const checkAuth = async () => {
    try {
      console.log("🔍 Checking authentication...");
      const response = await api.get("/api/auth/me");

      if (response.data.success) {
        const userData = response.data.data;
        setUser(userData);
        setIsAuthenticated(true);
        
        // ✅ Store in sessionStorage
        sessionStorage.setItem('user', JSON.stringify(userData));
        sessionStorage.setItem('userRole', userData.role);
        
        console.log("✅ Authenticated:", userData.email, "Role:", userData.role);
      } else {
        setUser(null);
        setIsAuthenticated(false);
        sessionStorage.clear();
      }
    } catch (err) {
      // ✅ Only log error if not 401 (unauthorized)
      if (err.response?.status !== 401) {
        console.error("Auth Error:", err.response?.data || err.message);
      }
      setUser(null);
      setIsAuthenticated(false);
      // ✅ Don't clear session on 401 for public routes
      if (err.response?.status !== 401) {
        sessionStorage.clear();
      }
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      console.log("🔐 Logging in with:", email);
      
      const response = await api.post("/api/auth/login", {
        email,
        password,
      });

      if (response.data.success) {
        const userData = response.data.data.user;
        const authToken = response.data.data.token;

        setUser(userData);
        setToken(authToken);
        setIsAuthenticated(true);

        if (authToken) {
          sessionStorage.setItem('authToken', authToken);
          sessionStorage.setItem('user', JSON.stringify(userData));
          sessionStorage.setItem('userRole', userData.role);
          
api.defaults.headers.common["Authorization"] = `Bearer ${authToken}`;
        }

        return {
          success: true,
          data: response.data.data,
          user: userData,
        };
      }

      return {
        success: false,
        message: response.data.message || "Login failed",
      };
    } catch (err) {
      console.error("❌ Login error:", err.response?.data || err.message);
      return {
        success: false,
        message: err.response?.data?.message || "Login failed",
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.post("/api/auth/register", userData);
      if (response.data.success) {
        return await login(userData.email, userData.password);
      }
      return {
        success: false,
        message: response.data.message || "Registration failed",
      };
    } catch (err) {
      console.error("❌ Register error:", err.response?.data || err.message);
      return {
        success: false,
        message: err.response?.data?.message || "Registration failed",
      };
    }
  };

  const logout = async () => {
    try {
      await api.post("/api/auth/logout");
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      sessionStorage.clear();
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
delete api.defaults.headers.common["Authorization"];
      console.log("✅ Logged out successfully");
    }
  };

const updateUser = (userData) => {
  setUser(userData);
  setIsAuthenticated(true);

  sessionStorage.setItem("user", JSON.stringify(userData));
  sessionStorage.setItem("userRole", userData.role);

  const storedToken = sessionStorage.getItem("authToken");

  if (storedToken) {
    setToken(storedToken);

    api.defaults.headers.common[
      "Authorization"
    ] = `Bearer ${storedToken}`;

  }
};

  const refreshUser = () => checkAuth();

  const getUserRole = () => {
    return user?.role || sessionStorage.getItem('userRole') || 'customer';
  };

  const isAdmin = () => {
    return getUserRole() === 'admin';
  };

  const isPartner = () => {
    return getUserRole() === 'partner';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        login,
        logout,
        register,
        refreshUser,
        checkAuth,
        updateUser,
        getUserRole,
        isAdmin,
        isPartner,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};