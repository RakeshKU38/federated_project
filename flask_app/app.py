from flask import Flask, render_template, request, jsonify, send_from_directory
import re, os
from dotenv import load_dotenv
load_dotenv()

app = Flask(__name__, static_folder="static", template_folder="templates")
# ===== Firebase Admin + Emulator support =====
USE_FIREBASE = os.environ.get("USE_FIREBASE_EMULATOR", "0") in ("1","true","True")
FIREBASE_PROJECT_ID = os.environ.get("FIREBASE_PROJECT_ID", "demo-project")
if USE_FIREBASE:
    # When running the Emulator Suite, set the emulator host environment variables
    os.environ.setdefault("FIRESTORE_EMULATOR_HOST", os.environ.get("FIRESTORE_EMULATOR_HOST", "127.0.0.1:8080"))
    os.environ.setdefault("FIREBASE_AUTH_EMULATOR_HOST", os.environ.get("FIREBASE_AUTH_EMULATOR_HOST", "127.0.0.1:9099"))
    print("Running with Firebase Emulator settings:", os.environ.get("FIRESTORE_EMULATOR_HOST"), os.environ.get("FIREBASE_AUTH_EMULATOR_HOST"))
try:
    import firebase_admin
    from firebase_admin import credentials, auth as firebase_auth, firestore as firebase_firestore
    # For emulator usage you can still initialize the SDK with a service account file.
    # If you don't have one for local testing, you can initialize with a minimal credential and project ID.
    cred_path = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS", "")
    if cred_path and os.path.exists(cred_path):
        cred = credentials.Certificate(cred_path)
        firebase_admin.initialize_app(cred, {"projectId": FIREBASE_PROJECT_ID})
    else:
        # Initialize without a service account when using emulator (works for testing)
        firebase_admin.initialize_app(options={"projectId": FIREBASE_PROJECT_ID})
    db = firebase_firestore.client()
    print("Initialized firebase_admin, connected to project:", FIREBASE_PROJECT_ID)
except Exception as e:
    print("Firebase Admin SDK not initialized:", str(e))
    firebase_admin = None
    firebase_auth = None
    db = None

# Example endpoints to demonstrate Firestore and Auth usage (emulator-aware)
@app.route("/api/firestore/write", methods=["POST"])
def fs_write():
    if db is None:
        return jsonify({"error":"Firestore client not available. Set USE_FIREBASE_EMULATOR=1 and start emulators."}), 500
    data = request.get_json(force=True) or {}
    collection = data.get("collection", "test_collection")
    doc_id = data.get("doc_id")
    payload = data.get("payload", {"message":"hello from flask"})
    if doc_id:
        ref = db.collection(collection).document(doc_id)
        ref.set(payload)
        return jsonify({"ok": True, "id": doc_id})
    else:
        ref = db.collection(collection).add(payload)
        return jsonify({"ok": True, "id": ref[1].id})

@app.route("/api/firestore/read", methods=["GET"])
def fs_read():
    if db is None:
        return jsonify({"error":"Firestore client not available."}), 500
    collection = request.args.get("collection", "test_collection")
    docs = db.collection(collection).stream()
    out = {d.id: d.to_dict() for d in docs}
    return jsonify(out)

@app.route("/api/auth/create-user", methods=["POST"])
def auth_create():
    if firebase_auth is None:
        return jsonify({"error":"Firebase auth not available."}), 500
    data = request.get_json(force=True) or {}
    email = data.get("email")
    password = data.get("password", "password123")
    if not email:
        return jsonify({"error":"email required"}), 400
    try:
        user = firebase_auth.create_user(email=email, password=password)
        return jsonify({"uid": user.uid, "email": user.email})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

def simple_summary(text, max_len=200):
    sentences = re.split(r'(?<=[.!?])\s+', text.strip())
    out = []
    length = 0
    for s in sentences:
        out.append(s)
        length += len(s)
        if length >= max_len:
            break
    summary = " ".join(out)
    if not summary:
        summary = text[:max_len]
    return summary

def assess_threat(text):
    threat_keywords = {
        "high": ["kill", "bomb", "attack", "explode", "destroy", "terror"],
        "medium": ["steal", "threat", "harm", "hurt", "weapon"],
        "low": ["suspicious", "fraud", "scam", "phish"]
    }
    tcount = {"high":0,"medium":0,"low":0}
    text_l = text.lower()
    for level, words in threat_keywords.items():
        for w in words:
            if w in text_l:
                tcount[level] += 1
    if tcount["high"]>0:
        return "high"
    if tcount["medium"]>0:
        return "medium"
    if tcount["low"]>0:
        return "low"
    return "low"

def confidence_score(text):
    base = min(0.5, len(text)/1000)
    keywords = re.findall(r'\b(kill|bomb|attack|explode|destroy|terror|steal|threat|harm|hurt|weapon|suspicious|fraud|scam|phish)\b', text, flags=re.I)
    bonus = min(0.5, len(keywords)*0.1)
    return round(min(1.0, base + bonus), 3)

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/summarize", methods=["POST"])
def summarize():
    data = request.get_json(force=True)
    message = data.get("messageText") if isinstance(data, dict) else None
    if not message:
        return jsonify({"error":"messageText missing"}), 400
    summary = simple_summary(message)
    threat = assess_threat(message)
    confidence = confidence_score(message)
    return jsonify({
        "summary": summary,
        "threatLevel": threat,
        "confidenceScore": confidence
    })

# Serve static files (if needed)
@app.route('/static/<path:path>')
def static_file(path):
    return send_from_directory('static', path)

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)