import React, { useState } from 'react';
import { auth } from '../components/firebaseConfig';
import { sendEmailVerification, createUserWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from 'react-router-dom'; 
import './firebase_signup.css'; // スタイルシートを適用する場合

const Signup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

    const handleSignUp = async (e) => {
      e.preventDefault();
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        sendEmailVerification(auth.currentUser)
        window.alert("確認メールを送信しました。")

        console.log('User registered successfully', user);
        navigate('/login')

      }  catch (error) {
        console.error('Error signing up: ', error);
        switch (error.code) {
          case 'auth/email-already-in-use':
            setErrorMessage('このメールアドレスは既に使用されています。');
            break;
          case 'auth/invalid-email':
            setErrorMessage('無効なメールアドレスです。');
            break;
          case 'auth/operation-not-allowed':
            setErrorMessage('メールアドレスとパスワードによる登録は現在許可されていません。');
            break;
          case 'auth/weak-password':
            setErrorMessage('パスワードが短すぎます。もう少し強力なパスワードを設定してください。');
            break;
          default:
            setErrorMessage('ユーザー登録に失敗しました。もう一度お試しください。');
            break;
        }
      }
    }

  return (
    <div className="signup-container">
      <div className="signup-content">
        <h2>Sign Up</h2>
        <form onSubmit={handleSignUp}>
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
          <button type="submit">Sign Up</button>
        </form>
        <button onClick={() => navigate('/login')} className="login-button">return to login</button>
        <p className={`error ${errorMessage ? 'show' : ''}`}>{errorMessage || '\u00A0'}</p>
      </div>
    </div>
  );
};

export default Signup;
