import React, { useMemo, useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

/* =========================
   Local storage helpers
   ========================= */
const STORE = "mindease_frontend_only_v1";
const save = (k: string, v: any) => {
  const db = JSON.parse(localStorage.getItem(STORE) || "{}");
  db[k] = v;
  localStorage.setItem(STORE, JSON.stringify(db));
};
const load = <T,>(k: string, fallback: T) => {
  const db = JSON.parse(localStorage.getItem(STORE) || "{}");
  return (db[k] ?? fallback) as T;
};

/* =========================
   Language strings (EN, HI, TA, KN)
   ========================= */
type Lang = "en" | "hi" | "ta" | "kn";

const L: Record<Lang, Record<string, string>> = {
  en: {
    appName: "MindEase AI",
    checkin: "Check-in",
    journal: "Journal",
    exercises: "Exercises",
    insights: "Insights",
    privacy: "Privacy",
    crisis:
      "If you’re in crisis or considering self-harm, contact local emergency services or a 24/7 helpline. This app is a general wellbeing aid and not a medical device.",
    homeTitle: "Your personal mental health companion",
    homeTag:
      "Frontend-only demo: daily check-ins, exercises, and a mood trend chart — all saved in your browser.",
    btnStart: "Start a check-in",
    btnPrivacy: "Privacy",
    daily: "Daily Check-in",
    desc: "Type a few lines about how you’re feeling.",
    placeholder: "What’s on your mind today?",
    sentiment: "Sentiment",
    save: "Save check-in",
    saved: "Saved locally (frontend only).",
    journalTitle: "Journal",
    journalDesc: "Your reflections (saved locally)",
    noEntries: "No entries yet.",
    insightsTitle: "Mood insights",
    insightsDesc: "Trend from your check-ins",
    privacyTitle: "Privacy & Data",
    privacyDesc: "Frontend-only demo — nothing leaves your device.",
    lang: "Language",
    reminder: "No check-in today yet. Take 1 minute to reflect?",
    dismiss: "Dismiss",
    export: "Export JSON"
  },
  hi: {
    appName: "MindEase AI",
    checkin: "चेक-इन",
    journal: "जर्नल",
    exercises: "व्यायाम",
    insights: "इनसाइट्स",
    privacy: "गोपनीयता",
    crisis:
      "यदि आप संकट में हैं या स्वयं को नुकसान पहुँचाने के बारे में सोच रहे हैं, तो स्थानीय आपातकालीन सेवाओं या 24/7 हेल्पलाइन से संपर्क करें। यह ऐप सामान्य कल्याण सहायता है।",
    homeTitle: "आपका व्यक्तिगत मानसिक स्वास्थ्य साथी",
    homeTag:
      "फ्रंटएंड डेमो: दैनिक चेक-इन, व्यायाम और मूड ट्रेंड चार्ट — सब कुछ आपके ब्राउज़र में सहेजा जाता है।",
    btnStart: "चेक-इन शुरू करें",
    btnPrivacy: "गोपनीयता",
    daily: "दैनिक चेक-इन",
    desc: "अपनी भावनाओं के बारे में कुछ पंक्तियाँ लिखें।",
    placeholder: "आज आपके मन में क्या चल रहा है?",
    sentiment: "भाव",
    save: "चेक-इन सहेजें",
    saved: "स्थानीय रूप से सहेजा गया।",
    journalTitle: "जर्नल",
    journalDesc: "आपकी प्रविष्टियाँ (इस ब्राउज़र में)",
    noEntries: "अभी कोई प्रविष्टि नहीं है।",
    insightsTitle: "मूड इनसाइट्स",
    insightsDesc: "आपके चेक-इन से ट्रेंड",
    privacyTitle: "गोपनीयता और डेटा",
    privacyDesc: "आपका डेटा डिवाइस से बाहर नहीं जाता।",
    lang: "भाषा",
    reminder: "आज अभी तक कोई चेक-इन नहीं। 1 मिनट निकालें?",
    dismiss: "हटा दें",
    export: "JSON निर्यात"
  },
  ta: {
    appName: "MindEase AI",
    checkin: "செக்-இன்",
    journal: "ஜர்னல்",
    exercises: "பயிற்சிகள்",
    insights: "உள்ளடக்கம்",
    privacy: "தனியுரிமை",
    crisis:
      "அவசரநிலை அல்லது தற்கொலை எண்ணம் இருந்தால், உடனடியாக உதவி எண்களை தொடர்பு கொள்ளுங்கள். இது நலன்புரி உதவி பயன்பாடு; மருத்துவ சாதனம் அல்ல.",
    homeTitle: "உங்கள் தனிப்பட்ட மனநலம் துணை",
    homeTag:
      "முன் முனைய டெமோ: தினசரி செக்-இன், பயிற்சிகள், மற்றும் மனநிலை வரைபடம் — அனைத்தும் உலாவியில் சேமிக்கப்படும்.",
    btnStart: "செக்-இன் தொடங்கவும்",
    btnPrivacy: "தனியுரிமை",
    daily: "தினசரி செக்-இன்",
    desc: "உங்கள் உணர்வுகளைப் பற்றி சில வரிகள் எழுதுங்கள்.",
    placeholder: "இன்று உங்கள் மனதில் என்ன?",
    sentiment: "உணர்வு",
    save: "செக்-இன் சேமிக்க",
    saved: "உள்ளூர் சேமிப்பு (Frontend மட்டும்).",
    journalTitle: "ஜர்னல்",
    journalDesc: "உங்கள் பதிவுகள் (உலாவியில் சேமிக்கப்பட்டது)",
    noEntries: "பதிவுகள் இல்லை.",
    insightsTitle: "மனநிலை உள்ளடக்கம்",
    insightsDesc: "உங்கள் செக்-இன்களிலிருந்து போக்கு",
    privacyTitle: "தனியுரிமை & தரவு",
    privacyDesc: "எந்த தரவும் உங்கள் சாதனத்துக்கு வெளியே செல்லாது.",
    lang: "மொழி",
    reminder: "இன்று இன்னும் செக்-இன் இல்லை. 1 நிமிடம் ஒதுக்கலாமா?",
    dismiss: "மூடவும்",
    export: "JSON ஏற்றுமதி"
  },
  kn: {
    appName: "MindEase AI",
    checkin: "ಚೆಕ್-ಇನ್",
    journal: "ಜರ್ನಲ್",
    exercises: "ವ್ಯಾಯಾಮಗಳು",
    insights: "ಅವಲೋಕನಗಳು",
    privacy: "ಗೌಪ್ಯತೆ",
    crisis:
      "ನೀವು ಸಂಕಷ್ಟದಲ್ಲಿದ್ದರೆ ಅಥವಾ ಸ್ವಹಾನಿ ಕುರಿತು ಯೋಚಿಸುತ್ತಿದ್ದರೆ, ದಯವಿಟ್ಟು ಸ್ಥಳೀಯ ತುರ್ತು ಸೇವೆಗಳು ಅಥವಾ 24/7 ಸಹಾಯವಾಣಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ. ಇದು ಕಲ್ಯಾಣ ಸಹಾಯ ಆಪ್ ಮಾತ್ರ; ವೈದ್ಯಕೀಯ ಸಾಧನವಲ್ಲ.",
    homeTitle: "ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಮಾನಸಿಕ ಆರೋಗ್ಯ ಸಂಗಾತಿ",
    homeTag:
      "ಫ್ರಂಟ್‌ಎಂಡ್ ಡೆಮೊ: ದೈನಂದಿನ ಚೆಕ್-ಇನ್, ವ್ಯಾಯಾಮಗಳು ಮತ್ತು ಮೂಡ್ ಟ್ರೆಂಡ್ ಚಾರ್ಟ್ — ಎಲ್ಲವೂ ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ಉಳಿಯುತ್ತದೆ.",
    btnStart: "ಚೆಕ್-ಇನ್ ಆರಂಭಿಸಿ",
    btnPrivacy: "ಗೌಪ್ಯತೆ",
    daily: "ದೈನಂದಿನ ಚೆಕ್-ಇನ್",
    desc: "ನೀವು ಹೇಗೆ ಭಾವಿಸುತ್ತೀರಿ ಎಂಬುದನ್ನು ಕೆಲವು ಸಾಲಗಳಲ್ಲಿ ಬರೆಯಿರಿ.",
    placeholder: "ಇಂದು ನಿಮ್ಮ ಮನಸ್ಸಿನಲ್ಲಿ ಏನು?",
    sentiment: "ಭಾವ",
    save: "ಚೆಕ್-ಇನ್ ಉಳಿಸಿ",
    saved: "ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ (ಫ್ರಂಟ್‌ಎಂಡ್ ಮಾತ್ರ).",
    journalTitle: "ಜರ್ನಲ್",
    journalDesc: "ನಿಮ್ಮ ಬರಹಗಳು (ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಿದವು)",
    noEntries: "ಇನ್ನೂ ಯಾವುದೇ ದಾಖಲೆ ಇಲ್ಲ.",
    insightsTitle: "ಮೂಡ್ ಅವಲೋಕನ",
    insightsDesc: "ನಿಮ್ಮ ಚೆಕ್-ಇನ್‌ಗಳಿಂದ ಕಂಡುಬರುವ ಪ್ರವೃತ್ತಿ",
    privacyTitle: "ಗೌಪ್ಯತೆ ಮತ್ತು ಡೇಟಾ",
    privacyDesc: "ನಿಮ್ಮ ಡೇಟಾ ಸಾಧನದ ಹೊರಗೆ ಹೋಗುವುದಿಲ್ಲ.",
    lang: "ಭಾಷೆ",
    reminder: "ಇಂದು ಇನ್ನೂ ಚೆಕ್-ಇನ್ ಇಲ್ಲ. 1 ನಿಮಿಷ ತೆಗೆದುಕೊಳ್ಳಲಿಚ್ಚೆ?",
    dismiss: "ಮುಚ್ಚಿ",
    export: "JSON ರಫ್ತು"
  }
};

/* =========================
   Exercises (with KN)
   ========================= */
const exercises = [
  {
    id: "b46",
    title: { en:"Breathing 4–6", hi:"4–6 श्वास", ta:"சுவாசம் 4–6", kn:"ಉಸಿರಾಟ 4–6" },
    duration: { en:"2–3 min", hi:"2–3 मिनट", ta:"2–3 நிமி", kn:"2–3 ನಿಮಿಷ" },
    steps: {
      en:["Inhale 4","Exhale 6","Repeat 8–12 times"],
      hi:["4 गिनकर श्वास लें","6 गिनकर छोड़ें","8–12 बार दोहराएँ"],
      ta:["4 வரை மூச்சை இழுத்து","6 வரை விடுங்கள்","8–12 முறை மீண்டும்"],
      kn:["4 ಎಣಿಕೆ ಉಸಿರೆಳೆ","6 ಎಣಿಕೆ ಉಸಿರಿಡಿ","8–12 ಬಾರಿ ಮರುಕಳಿಸಿ"]
    }
  },
  {
    id: "box",
    title: { en:"Box Breathing (4-4-4-4)", hi:"बॉक्स ब्रीदिंग (4-4-4-4)", ta:"பாக್ಸ್ சுவாசம் (4-4-4-4)", kn:"ಬಾಕ್ಸ್ ಉಸಿರಾಟ (4-4-4-4)" },
    duration: { en:"2 min", hi:"2 मिनट", ta:"2 நிமி", kn:"2 ನಿಮಿಷ" },
    steps: {
      en:["Inhale 4","Hold 4","Exhale 4","Hold 4"],
      hi:["4 तक श्वास","4 तक रोकें","4 तक छोड़ें","4 तक रोकें"],
      ta:["4 வரை இழுத்து","4 வரை தடுத்து","4 வரை விடுங்கள்","4 வரை தடுத்து"],
      kn:["4 ಎಣಿಕೆ ಉಸಿರೆಳೆ","4 ಎಣಿಕೆ ಹಿಡಿಸಿ","4 ಎಣಿಕೆ ಉಸಿರಿಡಿ","4 ಎಣಿಕೆ ಹಿಡಿಸಿ"]
    }
  }
];

/* =========================
   Small UI helpers
   ========================= */
function Card({ children }: { children: React.ReactNode }) {
  return <div className="border rounded-xl p-4 bg-card">{children}</div>;
}
function Crisis({ text }: { text: string }) {
  return (
    <div className="mb-6 rounded-xl border bg-amber-50 text-amber-900 p-3 text-sm">
      {text}
    </div>
  );
}
function todayISO() { return new Date().toISOString().slice(0,10); }
function hasEntryToday() {
  const entries = load<any[]>("moodHistory", []);
  return entries.some(e => e.date === todayISO());
}

/* =========================
   Sentiment (demo only)
   ========================= */
function simpleSentiment(text: string) {
  if (!text) return 0;
  const t = text.toLowerCase();
  const neg = ["sad", "stress", "angry", "worried", "hopeless"];
  const pos = ["happy", "calm", "good", "relaxed", "excited"];
  let s = 0;
  neg.forEach((w) => t.includes(w) && (s -= 1));
  pos.forEach((w) => t.includes(w) && (s += 1));
  return Math.max(-3, Math.min(3, s)) / 3;
}

/* =========================
   Pages
   ========================= */
function HomePage({ lang }: { lang: Lang }) {
  const n = useNavigate();
  const T = L[lang];
  return (
    <section className="grid md:grid-cols-2 gap-8 items-center">
      <div>
        <h1 className="text-3xl md:text-5xl font-extrabold">{T.homeTitle}</h1>
        <p className="mt-4 text-muted">{T.homeTag}</p>
        <div className="mt-6 flex gap-3">
          <button onClick={() => n("/checkin")} className="px-4 py-2 rounded-lg btn-primary">
            {T.btnStart}
          </button>
          <button onClick={() => n("/privacy")} className="px-4 py-2 rounded-lg btn-outline">
            {T.btnPrivacy}
          </button>
        </div>
      </div>
      <Card>
        <h3 className="font-semibold">Today’s snapshot</h3>
        <p className="text-sm text-muted">Recent mood trend (from your check-ins)</p>
        <div className="h-56 mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={load<any[]>("moodHistory", [])}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" hide />
              <YAxis domain={[-1,1]} ticks={[-1,-0.5,0,0.5,1]} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#6b7280" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </section>
  );
}

function CheckInPage({ lang }: { lang: Lang }) {
  const T = L[lang];
  const [text, setText] = useState("");
  const score = useMemo(() => simpleSentiment(text), [text]);
  const trend = score > 0.3 ? "😊" : score < -0.3 ? "😟" : "😐";

  const saveEntry = () => {
    const history = load<any[]>("moodHistory", []);
    history.push({ date: todayISO(), text, score });
    save("moodHistory", history);
    setText("");
    alert(T.saved);
  };

  return (
    <section className="grid lg:grid-cols-2 gap-6">
      <Card>
        <h3 className="font-semibold">{T.daily}</h3>
        <p className="text-sm text-muted">{T.desc}</p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={T.placeholder}
          className="mt-3 w-full min-h-[160px] rounded-lg border p-3 bg-card fg"
        />
        <div className="mt-3 flex items-center justify-between text-sm">
          <span>{T.sentiment}: {trend}</span>
          <button onClick={saveEntry} className="px-4 py-2 rounded-lg btn-primary">
            {T.save}
          </button>
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold">{L.en.exercises /* label only */}</h3>
        <p className="text-sm text-muted">Gentle, practical steps you can try</p>
        <div className="mt-3 grid gap-3">
          {exercises.map((ex) => (
            <div key={ex.id} className="rounded-lg border p-3 bg-card">
              <div className="flex items-center justify-between">
                <p className="font-medium">{ex.title[lang]}</p>
                <span className="text-xs text-muted">{ex.duration[lang]}</span>
              </div>
              <ul className="list-disc ml-5 mt-2 text-sm">
                {ex.steps[lang].map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}

function JournalPage({ lang }: { lang: Lang }) {
  const T = L[lang];
  const entries = load<any[]>("moodHistory", []);

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mindease-journal.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold">{T.journalTitle}</h3>
          <p className="text-sm text-muted">{T.journalDesc}</p>
        </div>
        <button onClick={exportJSON} className="px-3 py-2 rounded-lg btn-outline text-sm">{T.export}</button>
      </div>
      <div className="mt-3 space-y-3">
        {[...entries].reverse().map((e, i) => (
          <div key={i} className="rounded-lg border p-3 bg-card">
            <div className="text-xs text-muted">{e.date}</div>
            <div className="mt-1">{e.text}</div>
            <div className="text-xs mt-1">Score: {Number(e.score).toFixed(2)}</div>
          </div>
        ))}
        {entries.length === 0 && <div className="text-sm text-muted">{T.noEntries}</div>}
      </div>
    </Card>
  );
}

function ExercisesPage({ lang }: { lang: Lang }) {
  return (
    <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      {exercises.map(ex => (
        <Card key={ex.id}>
          <h4 className="font-semibold">{ex.title[lang]}</h4>
          <p className="text-sm text-muted">{ex.duration[lang]}</p>
          <ol className="list-decimal ml-5 mt-2 text-sm space-y-1">
            {ex.steps[lang].map((s, i) => <li key={i}>{s}</li>)}
          </ol>
        </Card>
      ))}
    </section>
  );
}

function InsightsPage({ lang }: { lang: Lang }) {
  const T = L[lang];
  const data = load<any[]>("moodHistory", []);
  return (
    <Card>
      <h3 className="font-semibold">{T.insightsTitle}</h3>
      <p className="text-sm text-muted">{T.insightsDesc}</p>
      <div className="h-80 mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[-1,1]} ticks={[-1,-0.5,0,0.5,1]} />
            <Tooltip />
            <Line type="monotone" dataKey="score" stroke="#6b7280" strokeWidth={2} dot />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

function PrivacyPage({ lang }: { lang: Lang }) {
  const T = L[lang];
  return (
    <Card>
      <h3 className="font-semibold">{T.privacyTitle}</h3>
      <p className="text-sm text-muted">{T.privacyDesc}</p>
    </Card>
  );
}

/* =========================
   Root App (theme, lang, reminder)
   ========================= */
export default function App() {
  const [lang, setLang] = useState<Lang>((localStorage.getItem("lang") as Lang) || "en");
  const [dark, setDark] = useState<boolean>(localStorage.getItem("theme") === "dark");
  const T = L[lang];

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  const changeLang = (l: Lang) => {
    setLang(l);
    localStorage.setItem("lang", l);
  };

  const remindKey = "remind-" + todayISO();
  const showReminder = !hasEntryToday() && localStorage.getItem(remindKey) !== "off";

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-bg fg">
        <header className="border-b sticky top-0 bg-header backdrop-blur">
          <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
            <Link to="/" className="font-extrabold">{T.appName}</Link>
            <nav className="flex gap-4 text-sm">
              <Link to="/checkin">{T.checkin}</Link>
              <Link to="/journal">{T.journal}</Link>
              <Link to="/exercises">{T.exercises}</Link>
              <Link to="/insights">{T.insights}</Link>
              <Link to="/privacy">{T.privacy}</Link>
            </nav>
            <div className="flex items-center gap-2">
              <select
                value={lang}
                onChange={(e) => changeLang(e.target.value as Lang)}
                className="border rounded-lg p-1 text-sm bg-card fg"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="ta">தமிழ்</option>
                <option value="kn">ಕನ್ನಡ</option>
              </select>
              <button onClick={() => setDark(d => !d)} className="border rounded-lg p-1 text-sm bg-card fg">
                {dark ? "☀️ Light" : "🌙 Dark"}
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 py-8">
          {showReminder && (
            <div className="mb-4 border rounded-xl p-3 bg-card flex items-center justify-between">
              <span className="text-sm">{T.reminder}</span>
              <button onClick={() => localStorage.setItem(remindKey, "off")} className="px-3 py-1 rounded-lg btn-outline">
                {T.dismiss}
              </button>
            </div>
          )}
          <Crisis text={T.crisis} />
          <Routes>
            <Route path="/" element={<HomePage lang={lang} />} />
            <Route path="/checkin" element={<CheckInPage lang={lang} />} />
            <Route path="/journal" element={<JournalPage lang={lang} />} />
            <Route path="/exercises" element={<ExercisesPage lang={lang} />} />
            <Route path="/insights" element={<InsightsPage lang={lang} />} />
            <Route path="/privacy" element={<PrivacyPage lang={lang} />} />
          </Routes>
        </main>

        <footer className="border-t">
          <div className="max-w-6xl mx-auto px-4 py-8 text-sm text-muted flex justify-between">
            <p>© {new Date().getFullYear()} MindEase AI</p>
            <p>{T.privacyDesc}</p>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}
