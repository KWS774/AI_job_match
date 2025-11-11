import React, { useEffect } from "react";
import axios from "axios";
import { useNavigate } from 'react-router-dom';

import "./Home.css";

function Home() {
  const [messages, setMessages] = React.useState([]); // メッセージの履歴を管理
  const [restable, setrestable] = React.useState([]); //右パネルに表示する返答
  const [skills, setSkills] = React.useState("");
  const [concerns, setConcerns] = React.useState("");
  const [isPosting, setIsPosting] = React.useState(false);
  
  const navigate = useNavigate();
  const url = "http://127.0.0.1:8000/";

  const PostData = () => {
    if (!skills) {
      return;
    }
    if (isPosting) {
       window.alert('現在、質問中です。しばらくお待ちください。'); 
       return;
    }
    const authtoken = sessionStorage.getItem('authtoken');

    // ユーザーメッセージを追加（tableフィールドも含める）
    const userMessage = { sender: "user", text: "必須スキル : "+skills + "    備考 : " + concerns, table: [] };
    setMessages((prevMessages) => [...prevMessages, userMessage]);

    console.info({ skills: skills, concerns: concerns, authtoken: authtoken});
    setIsPosting(true);
    // サーバーにデータを送信
    axios
      .post(url, { skills: skills, authtoken: authtoken, concerns: concerns }) 
      .then((res) => {
        // サーバーの応答をbot-messageとして追加
        setrestable(res.data.table);
        const botMessage = { sender: "bot", text: res.data.message, table: res.data.table};
        console.info(messages)
        setMessages((prevMessages) => [
          ...prevMessages.slice(0, -1),
          { ...userMessage, table: res.data.table }, // ユーザーメッセージにtableを追加して更新
          botMessage
        ]);
      })
      .catch((error) => {
        if (error.response && error.response.status === 401) {
          console.error("認証に失敗しました。", error);
          window.alert("もう一度ログインを行ってください。");
          sessionStorage.removeItem("authtoken");
          navigate('/login');
        } else {
          console.error("エラーが発生しました！", error);
        }
      })
      .finally(()=>{setIsPosting(false)})
    ;
    
    // 入力フィールドをクリア
    setConcerns("");
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      if (event.shiftKey) {
        // シフトキーが押されている場合は改行を入力
        return;
      } else {
        // シフトキーが押されていない場合は送信を実行
        event.preventDefault();
        PostData();
      }
    }
  };
  
  return (
    <div className="App">
      <header className="App-header">
        <p>案件検索</p>
      </header>
      <div className="main-container">
        <div className="left-panel">
          <div className="response-area">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`message-box ${message.sender === "user" ? "user-message" : "bot-message"}`}
              >
                {message.text}
                {message.sender === "user" && ( <button onClick={() => setrestable(message.table)} className="review-button"></button> )}              </div>
            ))}
          </div>

          <div className="large-textbox-container">
            <input
              className="small-textbox"
              type="text"
              placeholder="必要なスキルを入力してください。"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <textarea
              className="large-textbox"
              placeholder="備考や、追加条件を入力してください"
              value={concerns}
              onChange={(e) => setConcerns(e.target.value)}
              onKeyDown={handleKeyDown}
            ></textarea>
            <button className="bottom-button" onClick={PostData}>検索する</button>
          </div>
        </div>


        <div className="right-panel">
          {restable && restable.length > 0 ? (
            restable.map((item) => (
              <table border="1" key={item.id} style={{ marginBottom: '20px' }}>
                <tbody>
                  <tr>
                    <th>名前</th>
                    <td>{item.name}</td>
                  </tr>
                  <tr>
                    <th>所持スキル</th>
                    <td>{item.matched_skills.join(", ")}</td>
                  </tr>
                  <tr>
                    <th>マッチ率</th>
                    <td>{item.ratio}</td>
                  </tr>
                  <tr>
                    <th>理由</th>
                    <td>{item.reason}</td>
                  </tr>
                </tbody>
              </table>
            ))
          ) : (
            <p>左側のフォームで検索を行います。</p>
          )}


        </div>
      </div>
    </div>
  );
}

export default Home;
