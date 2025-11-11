import sqlite3

# データベースに再接続
conn = sqlite3.connect('UserInfo.db')
cur = conn.cursor()

# サンプルデータを挿入
try:
    cur.execute('INSERT INTO users (UserID, Password) VALUES (?, ?)',
                ('user1', 'password123'))

    print("Data inserted successfully.")
except sqlite3.IntegrityError as e:
    print("Error inserting data:", e)

# データを確認
usr = "user1"
print ('SELECT * FROM users')
cur.execute('SELECT * FROM users')
rows = cur.fetchall()
for row in rows:
    print(row)

# 接続を閉じる
conn.commit()
conn.close()
