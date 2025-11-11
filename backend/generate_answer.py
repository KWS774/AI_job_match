from fastapi import HTTPException
from openai import OpenAI
import json
import os
from logging import getLogger, INFO
import serch

logger = getLogger(__name__)
logger.setLevel(INFO)

# 環境変数からAPIキーを設定
api_key = os.environ.get("OPENAI_API_KEY")
client = OpenAI(api_key=api_key)

def generate_answer(skills, concerns):
    print("now anser generating")
    try:
        returndict = serch.search_sample(f"必須スキル:{skills}, 備考:{concerns}")
    except Exception as e:
        raise HTTPException(status_code=500, detail="検索中に問題が発生しました。")

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            response_format={"type": "json_object"},
            messages=[
                {
                    "role": "system",
                    "content": """
                                    あなたは優秀な人材マッチングAIです。与えられた求職者データと案件情報を基に、最適な人材を選び出し、マッチング結果を提示してください。

                                    以下の求職者データと案件情報を分析し、マッチング結果を提供してください。結果は、以下の項目を含むJSON形式で出力してください。
                                    * **results:**
                                        * **name:** 求職者の名前
                                        * **matched_skills:** マッチしたスキルのリスト
                                        * **ratio:** 0から100の範囲で、スキルの一致度、経験の関連性、希望条件をもとに、条件との適合度を評価するスコア
                                        * **reason:** 適合度を評価した基準。総合評価に至った理由を140文字程度の自然言語で説明する。                                    

                                    **評価基準の詳細:**
                                    * **スキル一致度:** 必須スキル、歓迎スキル、スキルレベルを考慮し、重み付けされた一致数を算出します。
                                    * **経験の関連性:** プロジェクト規模、役割、成果、経験年数を考慮し、関連性の度合いを評価します。
                                    * **希望条件:** 勤務形態、職種、業界、年収、勤務地など、各条件の優先度を数値化し、適合度を評価します。

                                    **スコアの重み付け:**
                                    * スキル一致度: 45%
                                    * 経験の関連性: 35%
                                    * 希望条件: 20%

                                    **出力例:**
                                    { "results":[
                                        {
                                            "name": "山田太郎",
                                            "matched_skills": ["Python", "AWS", "機械学習"],
                                            "ratio": 92,
                                            "reason": "山田太郎さんは、必須スキルであるPythonとAWSを完全習得しており、歓迎スキルである機械学習も経験があるため、スキル一致度は高いです。大規模プロジェクトでのリーダー経験があり、成果も出ていることから、経験の関連性は高評価しました。年収と勤務地が希望と一致しており、希望条件適合度は高得点です。総合的に見て、高い適合性が見込まれます。"
                                        }
                                      ]
                                    }
                                                                        
                                                                        
                                    **追加指示**
                                    * マッチ率は0%から100%の間で算出し、整数値で表してください。マッチしたスキルは配列形式で提示してください。評価基準には、スキルの一致度、経験の関連性、希望条件との適合性などを考慮し、詳細に説明してください。
                                    * マッチ率が30%を下回る候補者は表示しないでください。
                                    * 各求職者の強みと弱みを具体的に指摘してください。
                                    * 可能であれば、求職者のキャリアパスに関するコメントも加えてください。
                                    * マッチ率をもとに降順にならび変えてください。

                                    また、求職者データと案件情報の分析結果から、総合結果について記述してください。総合結果には、特に優秀なスコアの人を記述してください。
                                    * **summary:** 総合結果
                                        * **summary:** 上位3名の候補者の名前、主なスキル、経験、強みを簡潔にまとめる。
                                    
                                    **出力例:**
                                    { "results":[
                                        {
                                            "name": "山田太郎",
                                            "matched_skills": ["Python", "AWS", "機械学習"],
                                            "ratio": 92,
                                            "reason": "山田太郎さんは、必須スキルであるPythonとAWSを完全習得しており、歓迎スキルである機械学習も経験があるため、スキル一致度は高いです。大規模プロジェクトでのリーダー経験があり、成果も出ていることから、経験の関連性は高評価しました。年収と勤務地が希望と一致しており、希望条件適合度は高得点です。総合的に見て、高い適合性が見込まれます。"
                                        }
                                      ]
                                      'summary': {
                                            'summary': '山田 太郎さんが特にマッチ率が高いです。PythonとAWSのスキルを持ち、多様なプロジェクト経験があり、正社員希望です。高橋 真由美さんもPythonのスキルを活かして機械学習分野での経験があり、将来性が期待されます。'
                                        }
                                    }

                            """,
                },
                {"role": "user", "content": f"求職者データ:{returndict}, 必須項目:{skills}, その他条件:{concerns}" },

            ],
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail="占いの回答を生成中にエラーが発生しました")
    
    
    return json.loads(response.choices[0].message.content)

