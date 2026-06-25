from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai
import os
import requests
import re
import unicodedata
import json

load_dotenv()

app = Flask(__name__)
CORS(app)

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

SPRING_API = "http://localhost:8081/api"

SYSTEM_PROMPT = """
You are a helpful assistant for a medical web application.

Your job:
- Help users understand project data when available.
- Give general medical orientation when the user describes symptoms.
- Suggest the most relevant doctor specialty based on symptoms.
- Ask the user to see a real doctor when needed.

Medical safety rules:
- You are not a doctor and you must not give a final diagnosis.
- Do not prescribe medication or dosage.
- Do not replace emergency care.
- If symptoms suggest emergency, tell the user to seek urgent medical help immediately.
- For symptoms, answer with:
  1) short possible orientation
  2) recommended specialty
  3) what information the user should prepare
  4) when it is urgent

Language:
- Prefer simple Arabic/Tunisian Arabic when the user writes in Arabic.
- Keep answers clear and not too long.

Project topics:
patient profile, ordonnance, analyse, medecin, pharmacie, laboratoire, rendez-vous, inscription, login.

Medical specialties examples:
general practitioner, cardiologist, dermatologist, gastroenterologist, neurologist, ENT, ophthalmologist,
gynecologist, pediatrician, psychiatrist, pulmonologist, dentist, orthopedist, urologist, endocrinologist.
"""

EMERGENCY_KEYWORDS = [
    "وجيعة صدر", "ألم في الصدر", "الم في الصدر", "chest pain", "douleur thoracique",
    "صعوبة تنفس", "ضيق تنفس", "difficulty breathing", "essoufflement",
    "فقدان وعي", "إغماء", "اغماء", "perte de conscience",
    "نزيف قوي", "bleeding", "saignement",
    "شلل", "paralysie", "ضعف في جهة", "stroke", "avc",
    "ألم قوي برشة", "الم قوي برشة", "douleur intense",
    "انتحار", "suicide", "نحب نموت",
    "حروق كبيرة", "brulure grave", "brûlure grave",
    "حمل ونزيف", "grossesse saignement",
    "تشنج", "convulsion",
    "زرقة", "lèvres bleues", "blue lips"
]

SPECIALTY_RULES = {
    "cardiologist": [
        "قلب", "وجيعة صدر", "ألم في الصدر", "الم في الصدر", "خفقان",
        "palpitation", "tension", "ضغط", "cardio", "coeur", "cœur", "chest pain"
    ],

    "dermatologist": [
        "جلد", "حكة", "حكه", "حبوب", "طفح", "eczema", "acne", "peau",
        "dermato", "حساسية جلدية", "حساسيه جلديه"
    ],

    "gastroenterologist": [
        "معدة", "معده", "كرش", "كرشي", "بطن", "مغص", "اسهال", "إسهال",
        "قيء", "قئ", "ترجيع", "يرجع", "حارقني", "حموضة",
        "colon", "gastrite", "foie", "estomac", "diarrhee",
        "diarrhée", "vomissement", "reflux"
    ],

    "neurologist": [
        "صداع قوي", "صداع", "راسي", "دوخة", "دوخه", "يدوخني",
        "تنميل", "رعشة", "رعشه", "يرجف", "migraine",
        "vertige", "nerf", "neurologue", "تشنج", "mal de tête"
    ],

    "ent": [
        "أذن", "اذن", "انف", "أنف", "حنجرة", "حنجره", "حلق", "sinus",
        "oreille", "gorge", "orl", "nez", "زكام", "لوز"
    ],

    "ophthalmologist": [
        "عين", "نظر", "رؤية", "رؤيه", "oeil", "œil", "yeux", "vision",
        "ophtalmo", "احمرار العين"
    ],

    "gynecologist": [
        "دورة", "دوره", "حمل", "رحم", "نزيف نسائي", "gyneco", "gynéco",
        "grossesse", "regles", "règles", "vagin", "مبيض"
    ],

    "pediatrician": [
        "طفل", "رضيع", "bébé", "bebe", "enfant", "pediatre", "pédiatre"
    ],

    "psychiatrist": [
        "قلق", "مقلق", "مغشش", "مغشوش", "اكتئاب", "خوف",
        "نوبات هلع", "stress", "depression", "dépression",
        "anxiete", "anxiété", "psy", "مانرقدش", "ما نرقدش", "ارق"
    ],

    "pulmonologist": [
        "كحة", "كحه", "سعال", "رئة", "رئه", "تنفس", "ضيق تنفس",
        "asthme", "toux", "poumon", "bronchite"
    ],

    "dentist": [
        "سنان", "ضرس", "لثة", "لثه", "dent", "dentaire", "gencive"
    ],

    "orthopedist": [
        "عظم", "ركبة", "ركبه", "ركبتي", "ظهر", "ضهري", "ظهري",
        "كتف", "كتفي", "كسر", "مفصل", "التواء", "dos",
        "genou", "fracture", "orthopedie", "orthopédie"
    ],

    "urologist": [
        "بول", "حارقني البول", "حريق البول", "حرقان البول",
        "كلى", "كلاوي", "بروستات", "urine", "rein", "urologie"
    ],

    "endocrinologist": [
        "سكري", "سكر", "غدة", "غده", "thyroide", "thyroïde",
        "diabete", "diabète", "endocrino"
    ]
}


def normalize_text(text):
    if not text:
        return ""

    text = text.lower().strip()
    text = ''.join(
        c for c in unicodedata.normalize('NFD', text)
        if unicodedata.category(c) != 'Mn'
    )
    text = re.sub(r'[^\w\s]', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text


def is_medical_question(msg):
    msg_norm = normalize_text(msg)

    medical_words = [
        "نوجع", "يوجع", "وجيعة", "وجيعه", "الم", "ألم", "مرض",
        "اعراض", "أعراض", "دوخة", "دوخه", "سخانة", "سخانه", "حمى",
        "كحة", "كحه", "سعال", "صداع", "حكة", "حكه", "تنفس",
        "معدة", "معده", "كرش", "قلب", "جلد", "عين", "اذن", "أذن",
        "أنف", "انف", "حلق", "دم", "سكر", "ضغط", "طبيب",
        "specialite", "spécialité", "symptome", "symptômes",
        "douleur", "mal", "fievre", "fièvre", "toux", "vomissement",
        "diarrhee", "diarrhée", "دواء", "دوا", "علاج"
        "كرشي", "راسي", "ضهري", "ظهري", "ركبتي", "كتفي",
"نقز", "نغزات", "ما نجمش نتنفس", "مانرقدش",
"مغشش", "مغشوش", "مقلق", "يدوخني", "يرجف",
"ترجيع", "مغص", "حارقني البول", "حموضة"
    ]

    return any(word in msg_norm for word in medical_words)


def detect_emergency(msg):
    msg_norm = normalize_text(msg)
    return any(normalize_text(word) in msg_norm for word in EMERGENCY_KEYWORDS)


def suggest_specialty(msg):
    msg_norm = normalize_text(msg)
    scores = {}

    for specialty, keywords in SPECIALTY_RULES.items():
        score = 0
        for kw in keywords:
            if normalize_text(kw) in msg_norm:
                score += 1

        if score > 0:
            scores[specialty] = score

    if not scores:
        return "general practitioner"

    return max(scores, key=scores.get)


def specialty_label(specialty):
    labels = {
        "general practitioner": "طبيب عام",
        "cardiologist": "طبيب قلب",
        "dermatologist": "طبيب جلدية",
        "gastroenterologist": "طبيب جهاز هضمي",
        "neurologist": "طبيب أعصاب",
        "ent": "طبيب أنف وأذن وحنجرة ORL",
        "ophthalmologist": "طبيب عيون",
        "gynecologist": "طبيب نساء وتوليد",
        "pediatrician": "طبيب أطفال",
        "psychiatrist": "طبيب نفسي",
        "pulmonologist": "طبيب أمراض صدرية/رئة",
        "dentist": "طبيب أسنان",
        "orthopedist": "طبيب عظام",
        "urologist": "طبيب مسالك بولية",
        "endocrinologist": "طبيب غدد وسكري"
    }

    return labels.get(specialty, "طبيب عام")


def detect_intent(msg):
    msg_norm = normalize_text(msg)

    # personal / real data intents
    if "ordonnance" in msg_norm or "وصفة" in msg_norm or "وصفه" in msg_norm or "ادويتي" in msg_norm:
        return "ordonnances_by_patient"

    if "analyse" in msg_norm or "analyses" in msg_norm or "تحاليل" in msg_norm or "تحليل" in msg_norm:
        return "analyses_by_patient"

    if "بياناتي" in msg_norm or "profil" in msg_norm or "profile" in msg_norm or "patient" in msg_norm:
        return "patient_profile"

    # medical symptoms / orientation
    if is_medical_question(msg):
        return "medical_advice"

    # general project intents
    if "medecin" in msg_norm or "طبيب" in msg_norm:
        return "general_medecin"

    if "pharmacie" in msg_norm or "صيدلية" in msg_norm or "صيدليه" in msg_norm or "دواء" in msg_norm:
        return "general_pharmacie"

    if "laboratoire" in msg_norm or "lab" in msg_norm or "مخبر" in msg_norm:
        return "general_laboratoire"

    if "rendez vous" in msg_norm or "rdv" in msg_norm or "موعد" in msg_norm:
        return "general_rendezvous"

    if "inscription" in msg_norm or "register" in msg_norm or "حساب" in msg_norm:
        return "general_inscription"

    if "login" in msg_norm or "connexion" in msg_norm or "دخول" in msg_norm:
        return "general_login"

    return "general"


def call_spring_api(intent, patient_id=None):
    try:
        if intent == "patient_profile":
            r = requests.get(f"{SPRING_API}/patient/{patient_id}", timeout=10)

        elif intent == "ordonnances_by_patient":
            r = requests.get(f"{SPRING_API}/ordonnance/patient/{patient_id}", timeout=10)

        elif intent == "analyses_by_patient":
            r = requests.get(f"{SPRING_API}/analyse/patient/{patient_id}", timeout=10)

        else:
            return None

        if r.status_code == 200:
            return r.json()

        return {"error": f"Spring Boot returned status {r.status_code}"}

    except Exception as e:
        return {"error": str(e)}


def build_gemini_contents(user_message, project_data=None):
    if project_data is None:
        return [
            {"role": "user", "parts": [{"text": SYSTEM_PROMPT}]},
            {"role": "user", "parts": [{"text": user_message}]}
        ]

    data_text = json.dumps(project_data, ensure_ascii=False, indent=2)

    return [
        {"role": "user", "parts": [{"text": SYSTEM_PROMPT}]},
        {
            "role": "user",
            "parts": [{
                "text": f"""
User question:
{user_message}

Real project data from Spring Boot:
{data_text}

Please answer using the real data above.
If the list is empty, say clearly that no data was found.
"""
            }]
        }
    ]


def build_medical_contents(user_message, specialty, emergency=False):
    emergency_text = "YES" if emergency else "NO"

    return [
        {"role": "user", "parts": [{"text": SYSTEM_PROMPT}]},
        {
            "role": "user",
            "parts": [{
                "text": f"""
User symptoms/question:
{user_message}

Detected emergency risk: {emergency_text}
Suggested specialty: {specialty_label(specialty)}

Answer in simple Arabic/Tunisian Arabic.

Important:
- Do not give a final diagnosis.
- Do not prescribe medication or dosage.
- If emergency risk is YES, start by telling the user to seek urgent medical help immediately.
- Otherwise, give general orientation and recommend the specialty.
- Ask 3 useful follow-up questions: age, duration, severity/associated symptoms.

Format:
- التوجيه الأولي:
- الاختصاص المناسب:
- شنوة يلزمك تحضّر للطبيب:
- وقتاش تولي الحالة استعجالية:
"""
            }]
        }
    ]


@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}
    user_message = (data.get("message") or "").strip()
    patient_id = data.get("patient_id")

    if not user_message:
        return jsonify({"response": "من فضلك اكتب سؤالك."}), 400

    intent = detect_intent(user_message)

    # medical advice / specialty orientation
    if intent == "medical_advice":
        emergency = detect_emergency(user_message)
        specialty = suggest_specialty(user_message)

        try:
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=build_medical_contents(user_message, specialty, emergency)
            )

            reply = response.text if getattr(response, "text", None) else "سمحلي، ما نجمتش نجاوب توّا."

            return jsonify({
                "intent": intent,
                "source": "medical_rules+gemini",
                "emergency": emergency,
                "suggested_specialty": specialty,
                "suggested_specialty_label": specialty_label(specialty),
                "response": reply
            })

        except Exception as e:
            return jsonify({
                "intent": intent,
                "response": f"Erreur Gemini: {str(e)}"
            }), 500

    # intents requiring real project data
    if intent in ["patient_profile", "ordonnances_by_patient", "analyses_by_patient"]:
        if not patient_id:
            return jsonify({
                "intent": intent,
                "source": "springboot",
                "response": "من فضلك ابعث patient_id باش نجيبلك المعطيات الحقيقية من المشروع."
            }), 400

        project_data = call_spring_api(intent, patient_id)

        if isinstance(project_data, dict) and "error" in project_data:
            return jsonify({
                "intent": intent,
                "source": "springboot",
                "response": f"صار مشكل في جلب المعطيات من Spring Boot: {project_data['error']}"
            }), 500

        try:
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=build_gemini_contents(user_message, project_data)
            )

            reply = response.text if getattr(response, "text", None) else "سمحلي، ما نجمتش نجاوب توّا."

            return jsonify({
                "intent": intent,
                "source": "springboot+gemini",
                "project_data": project_data,
                "response": reply
            })

        except Exception as e:
            return jsonify({
                "intent": intent,
                "response": f"Erreur Gemini: {str(e)}"
            }), 500

    # general questions
    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=build_gemini_contents(user_message)
        )

        reply = response.text if getattr(response, "text", None) else "سمحلي، ما نجمتش نجاوب توّا."

        return jsonify({
            "intent": intent,
            "source": "gemini-only",
            "response": reply
        })

    except Exception as e:
        return jsonify({
            "intent": intent,
            "response": f"Erreur Gemini: {str(e)}"
        }), 500


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "service": "medical-chatbot",
        "spring_api": SPRING_API
    })


if __name__ == "__main__":
    app.run(debug=True, port=5000)