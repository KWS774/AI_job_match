import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';

const PrivateRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null); // 認証状態の管理
  const token = sessionStorage.getItem('authtoken'); // トークンを取得

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setIsAuthenticated(false);
        return;
      }

      try {
        const response = await axios.post('http://127.0.0.1:8000/login', { authtoken: token });
        if (response.status === 200) {
          console.info("認証完了");
          setIsAuthenticated(true);
        } else {
          console.error("認証失敗");
          setIsAuthenticated(false);
        }
      } catch (error) {
        if (error.response && error.response.status === 401) {
          console.error("認証失敗");
          sessionStorage.removeItem('authtoken');
          setIsAuthenticated(false);
        } else {
          console.error("認証エラー:", error);
          setIsAuthenticated(false);
        }
      }
    };

    verifyToken();
  }, [token]);

  if (isAuthenticated === null) {
    return <div>認証中...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return children;
};

export default PrivateRoute;
