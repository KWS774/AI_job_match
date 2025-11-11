# ベースイメージを指定します
FROM node:22

# 作業ディレクトリを設定します
WORKDIR /front

# パッケージファイルをコピーし、依存関係をインストールします
COPY package*.json ./
RUN npm install

# アプリケーションのソースコードをコピーします
COPY . .

# アプリケーションをビルドします
RUN npm run build

# アプリケーションを実行します
CMD ["npm", "start"]

# アプリケーションが利用するポートを指定します
EXPOSE 3000
