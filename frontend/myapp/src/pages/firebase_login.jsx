import React, { useState } from 'react';
import { auth } from '../components/firebaseConfig';
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from 'react-router-dom';
import './firebase_login.css';

// カスタムエラークラスの定義
class EmailVerifiedError extends Error {
  constructor(message) {
    super(message);
    this.name = 'EmailVerifiedError';
  }
}

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  // エラーメッセージの設定を関数に分離
  const setError = (error) => {
    if (error.name === "EmailVerifiedError") {
      setErrorMessage('メールを確認してください。');
    } else {
      console.error('Error logging in: ', error);
      setErrorMessage('メールアドレスまたはパスワードが間違っています。');
    }
  };

  // ログイン処理を関数に分割
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      if (!user.emailVerified) {
        console.log('email has not been verified');
        throw new EmailVerifiedError("email has not been verified");
      }

      const idToken = await user.getIdToken();
      sessionStorage.setItem('authtoken', idToken);
      console.log('Logged in successfully');
      navigate('/');
    } catch (error) {
      setError(error);
    }
  };

  return (
    <div className="login-container">
      <div className="login-content">
        <h2>Login</h2>
        <form onSubmit={handleLogin}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
          />
          <button type="submit">Login</button>
        </form>
        <button onClick={() => navigate('/signup')} className="signup-button">Sign Up</button>
        <p className={`error ${errorMessage ? 'show' : ''}`}>{errorMessage || '\u00A0'}</p>
      </div>
    </div>
  );
};

export default Login;
