# ベースイメージを指定します
FROM python:3.12

# 作業ディレクトリを設定します
WORKDIR /back

# 必要なPythonパッケージをインストールします
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# アプリケーションのソースコードをコピーします
COPY . .

# FastAPIを起動します
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]

# アプリケーションが利用するポートを指定します
EXPOSE 8000
