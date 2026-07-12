# -*- coding: utf-8 -*-
# ============================================================
# יצירת כל 189 איורי הכרטיסיות - גרסה 2 (תואמת מפתחות AQ. החדשים)
# מריצים ב-Google Colab. פנייה ישירה ל-API של Gemini, ללא SDK.
#
# לפני ההרצה:
# 1. מפתח API מ-aistudio.google.com (גם מפתח AQ. חדש עובד כאן!)
# 2. הקובץ tanakh-timeline-data-v2.1.json בתיקיית "השתלמות תנך תשפו" בדרייב
# 3. הרץ. ניתן להרצה חוזרת - מדלג על תמונות שכבר נוצרו.
# ============================================================

API_KEY = "הדבק-כאן-את-המפתח-שלך"   # <-- שנה אותי!

from google.colab import drive
drive.mount('/content/drive')

import json, time, os, base64, requests

FOLDER = "/content/drive/MyDrive/השתלמות תנך תשפו"
DATA_FILE = os.path.join(FOLDER, "tanakh-timeline-data-v2.1.json")
OUT_DIR = os.path.join(FOLDER, "images")
os.makedirs(OUT_DIR, exist_ok=True)

URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent"
HEADERS = {"x-goog-api-key": API_KEY, "Content-Type": "application/json"}

MASTER_PROMPT = (
    "Create a flat vector-style illustration for an educational Bible story "
    "card game for a religious Jewish school. Style: warm earthy palette "
    "(sand, terracotta, deep blue, olive green), soft rounded shapes, ancient "
    "Near-Eastern biblical setting, modest robes on all figures, stylized "
    "simple faces with minimal detail, respectful and non-graphic even in "
    "battle scenes, absolutely no text or letters or numbers in the image, "
    "no depiction of God, clean composition on a solid light background, "
    "portrait aspect ratio 3:4. Scene: {scene}"
)

with open(DATA_FILE, encoding="utf-8") as f:
    data = json.load(f)

units = [u for b in data["books"] for u in b["units"]]
print(f"סה\"כ יחידות: {len(units)}")

done, skipped, failed = 0, 0, []
for u in units:
    path = os.path.join(OUT_DIR, f"{u['id']}.png")
    if os.path.exists(path):
        skipped += 1
        continue
    body = {"contents": [{"parts": [{"text": MASTER_PROMPT.format(scene=u["img"])}]}]}
    ok = False
    for attempt in range(3):
        try:
            r = requests.post(URL, headers=HEADERS, json=body, timeout=180)
            if r.status_code == 429:
                print("  מכסה/קצב - ממתין 60 שניות...")
                time.sleep(60)
                continue
            if r.status_code != 200:
                print(f"  שגיאה {r.status_code} ({u['id']}): {r.text[:150]}")
                time.sleep(10)
                continue
            for part in r.json()["candidates"][0]["content"]["parts"]:
                if "inlineData" in part and part["inlineData"].get("data"):
                    with open(path, "wb") as img:
                        img.write(base64.b64decode(part["inlineData"]["data"]))
                    ok = True
                    break
            if ok:
                break
        except Exception as e:
            print(f"  תקלה ({u['id']}): {str(e)[:120]}")
            time.sleep(10)
    if ok:
        done += 1
        print(f"[{done+skipped}/{len(units)}] OK {u['id']} - {u['title']}")
    else:
        failed.append(u["id"])
        print(f"[!] נכשל: {u['id']}")
    time.sleep(7)

print("\n===== סיכום =====")
print(f"נוצרו עכשיו: {done} | היו קיימות: {skipped} | נכשלו: {len(failed)}")
if failed:
    print("נכשלו:", ", ".join(failed))
    print("הרץ שוב - הסקריפט ישלים רק את החסרות.")
else:
    print(f"הכול מוכן! התמונות בתיקייה: {OUT_DIR}")
    print("גרור את תוכן התיקייה אל public/images/ בפרויקט של קלוד קוד.")
