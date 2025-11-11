import sqlite3

# データベースに接続（ファイルが存在しない場合は新規作成）
conn = sqlite3.connect('UserInfo.db')

# カーソルを作成
cur = conn.cursor()

# テーブルを作成
cur.execute('''
CREATE TABLE IF NOT EXISTS users (
    UserNo INTEGER PRIMARY KEY AUTOINCREMENT,  -- ユーザー番号（自動増分）
    UserID TEXT NOT NULL UNIQUE,              -- ユーザーID（ユニーク）
    Password TEXT NOT NULL                    -- パスワード
)
''')

print("Table 'users' created successfully.")


# 接続を閉じる
conn.commit()
conn.close()
