# -*- coding: utf-8 -*-
# ============================================================
# יצירת 189 איורי הכרטיסיות - גרסה 3
# חדש: בדיקה אוטומטית של שיטת האימות הנכונה למפתח שלך (AQ. או AIza)
# לפני תחילת העבודה. מריצים ב-Google Colab.
# ============================================================

API_KEY = "הדבק-כאן-את-המפתח-שלך"   # <-- שנה אותי! (להשאיר בין המרכאות)

from google.colab import drive
drive.mount('/content/drive')

import json, time, os, base64, requests

FOLDER = "/content/drive/MyDrive/השתלמות תנך תשפו"
DATA_FILE = os.path.join(FOLDER, "tanakh-timeline-data-v2.1.json")
OUT_DIR = os.path.join(FOLDER, "images")
os.makedirs(OUT_DIR, exist_ok=True)

BASE = "https://generativelanguage.googleapis.com/v1beta/models"
TEST_URL = f"{BASE}/gemini-2.5-flash:generateContent"
IMG_URL = f"{BASE}/gemini-2.5-flash-image:generateContent"

# ---- שלב 1: איתור שיטת האימות שעובדת עם המפתח שלך ----
print("בודק איזו שיטת אימות המפתח שלך מקבל...")
test_body = {"contents": [{"parts": [{"text": "hello"}]}]}
methods = [
    ("x-goog-api-key header", {"x-goog-api-key": API_KEY}, ""),
    ("Authorization Bearer",  {"Authorization": f"Bearer {API_KEY}"}, ""),
    ("query parameter",       {}, f"?key={API_KEY}"),
]
AUTH = None
for name, hdrs, qs in methods:
    try:
        h = dict(hdrs); h["Content-Type"] = "application/json"
        r = requests.post(TEST_URL + qs, headers=h, json=test_body, timeout=60)
        print(f"  {name}: {r.status_code}")
        if r.status_code == 200:
            AUTH = (h, qs)
            print(f"==> נמצאה שיטה שעובדת: {name}. ממשיכים!")
            break
    except Exception as e:
        print(f"  {name}: תקלה - {str(e)[:80]}")

if AUTH is None:
    raise SystemExit(
        "\nאף שיטת אימות לא עברה - המפתח עצמו נדחה על ידי גוגל.\n"
        "זו תקלה מוכרת במפתחות AQ. חדשים. שני פתרונות:\n"
        "1) console.cloud.google.com > APIs & Services > Credentials > Create API key\n"
        "   (מפתח מהקונסול לרוב יוצא בפורמט AIza שעובד) - ולהדביק אותו כאן במקום.\n"
        "2) לנסות שוב מחר - אצל חלק מהמשתמשים המפתח מתחיל לעבוד אחרי זמן קצר.\n"
    )

HEADERS, QS = AUTH

# ---- שלב 2: יצירת התמונות ----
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
            r = requests.post(IMG_URL + QS, headers=HEADERS, json=body, timeout=180)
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
