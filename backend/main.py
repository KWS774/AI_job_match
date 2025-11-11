from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import firebase_admin
from firebase_admin import credentials, auth
import os
from logging import getLogger, INFO
from generate_answer import generate_answer

app = FastAPI()

logger = getLogger(__name__)
logger.setLevel(INFO)

# firebaseのauthに使うデータを指定
cred_path = os.path.join(os.path.dirname(__file__), 'uranai-cc861-firebase-adminsdk-e13zr-8363319af6.json')
cred = credentials.Certificate(cred_path)
firebase_admin.initialize_app(cred)

class UserConcerns(BaseModel):
    skills: str
    authtoken: str
    concerns: str

class Logintoken(BaseModel):
    authtoken: str

origins = [
    "http://localhost:3000","http://localhost:3000/login"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/")
async def create_con(user: UserConcerns):
    try:
        logger.info(f"受信データ: {user}")
        logger.info(f"username: {user.skills}")
        logger.info(f"token: {user.authtoken}")
        logger.info(f"concerns: {user.concerns}")

    except ValidationError as e:
        print(f"バリデーションエラー: {e.json()}")
        raise HTTPException(status_code=422, detail=e.errors())

    if not (user.skills):
        raise HTTPException(status_code=400, detail="名前と質問内容は必須です")

    try:
        auth.verify_id_token(user.authtoken)
    except Exception as e:
        print(f"認証エラー: {e}")
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

    try:
        res = generate_answer(user.skills, user.concerns)
        data = res["results"]
        response_text = res["summary"]["summary"]
        return {
            "res": "ok",
            "message": f"{response_text}",
            "table": data
        }
    except HTTPException as e:
        raise e
    except Exception as e:
        print(f"Unexpected error: {e}")
        raise HTTPException(status_code=500, detail="予期しないエラーが発生しました")


@app.post("/login")
async def auth_login(token: Logintoken):
    try:
        return auth.verify_id_token(token.authtoken)["uid"]
    except Exception as e:
        print(f"認証エラー: {e}")
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
