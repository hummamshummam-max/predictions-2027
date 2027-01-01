import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import {
  Globe,
  PlusCircle,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Share2,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Clock,
  Users,
  Layers,
  FolderOpen,
  FileText,
  Sparkles,
  Trash2,
  Edit3,
  GitMerge,
  Split,
  Lock,
  LogOut,
  ArrowLeft,
  Info,
  Search,
  RefreshCw,
  X,
  Check,
  ExternalLink,
  Vote,
  EyeOff,
  Cpu,
  Building2,
  FlaskConical,
  Lightbulb,
  TrendingUp,
  Landmark,
  Rocket,
  Heart,
  Compass,
} from 'lucide-react';

// ============================================================================
// Firebase Initialization (Connected to your Firebase Project)
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyAJFYt8G2L-MaiggMmLBXqqnRmFzJFRu28",
  authDomain: "predictions-2027-8c45c.firebaseapp.com",
  projectId: "predictions-2027-8c45c",
  storageBucket: "predictions-2027-8c45c.firebasestorage.app",
  messagingSenderId: "1034238521456",
  appId: "1:1034238521456:web:6a5cbbf56b25af2b9144b5",
  measurementId: "G-341GS1B4CC"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : '2027-predictions-project';

// Helper for strict public Firestore paths (RULE 1)
const getPublicCollection = (name) =>
  collection(db, 'artifacts', appId, 'public', 'data', name);
const getPublicDoc = (name, id) =>
  doc(db, 'artifacts', appId, 'public', 'data', name, id);

// ============================================================================
// Constants & Default Seed Data (Categories ONLY — zero fake predictions)
// ============================================================================
const DEFAULT_CATEGORIES = [
  {
    id: 'cat-ai',
    slug: 'artificial-intelligence',
    name: 'Artificial Intelligence',
    description:
      'Model capabilities, AGI debates, AI agents, regulation, safety breakthroughs, and automation impacts across industries.',
    order: 1,
  },
  {
    id: 'cat-companies',
    slug: 'companies-business',
    name: 'Companies & Business',
    description:
      'Major corporate mergers, bankruptcies, product launches, leadership shifts, startups, and market dominance.',
    order: 2,
  },
  {
    id: 'cat-science',
    slug: 'science-mathematics',
    name: 'Science & Mathematics',
    description:
      'Peer-reviewed breakthroughs, unsolved math problems, biotechnology, medicine, physics, and climate science.',
    order: 3,
  },
  {
    id: 'cat-tech',
    slug: 'technology-inventions',
    name: 'Technology & Inventions',
    description:
      'Hardware advances, consumer devices, energy storage, fusion, quantum computing, robotics, and emerging protocols.',
    order: 4,
  },
  {
    id: 'cat-economy',
    slug: 'economy-financial-markets',
    name: 'Economy & Financial Markets',
    description:
      'Inflation, interest rates, recessions, equities, housing, labor markets, sovereign debt, and digital assets.',
    order: 5,
  },
  {
    id: 'cat-politics',
    slug: 'politics-world-events',
    name: 'Politics & World Events',
    description:
      'Elections, international treaties, geopolitical conflicts, trade policy, public institutions, and major legislation.',
    order: 6,
  },
  {
    id: 'cat-space',
    slug: 'space-exploration',
    name: 'Space & Exploration',
    description:
      'Orbital launches, lunar and Mars missions, commercial spaceflight, telescopes, and astronomical discoveries.',
    order: 7,
  },
  {
    id: 'cat-society',
    slug: 'society-daily-life',
    name: 'Society & Daily Life',
    description:
      'Culture, media, education, work habits, demographics, health trends, urban living, and how people interact.',
    order: 8,
  },
  {
    id: 'cat-other',
    slug: 'other-unclassified',
    name: 'Other / Unclassified',
    description:
      'Unusual, cross-disciplinary, rare, or ambiguous predictions that do not cleanly fit the eight primary categories.',
    order: 9,
  },
];

const SUGGESTED_TOPICS = [
  {
    id: 'sug-1',
    prompt: 'Will artificial general intelligence (AGI) be achieved?',
    hint: 'Define what threshold counts as AGI and whether it happens in 2027.',
    categoryId: 'cat-ai',
  },
  {
    id: 'sug-2',
    prompt: 'Will a major technology company go bankrupt?',
    hint: 'Name the company or sector and distinguish bankruptcy from a stock drop.',
    categoryId: 'cat-companies',
  },
  {
    id: 'sug-3',
    prompt: 'Will there be a major mathematical discovery?',
    hint: 'Specify an open conjecture, AI-assisted proof, or notable breakthrough.',
    categoryId: 'cat-science',
  },
  {
    id: 'sug-4',
    prompt: 'Will AI significantly reduce demand for graphic designers?',
    hint: 'Describe the expected scale or type of design work affected.',
    categoryId: 'cat-ai',
  },
  {
    id: 'sug-5',
    prompt: 'Will a new revolutionary technology emerge?',
    hint: 'Explain what domain it targets (energy, compute, biotech, etc.).',
    categoryId: 'cat-tech',
  },
];

// Curated Quick Pulse Vote questions for the top of the homepage
const PULSE_POLLS = [
  {
    id: 'poll-agi',
    question: 'Will AGI be achieved in 2027?',
    categoryTag: 'Artificial Intelligence',
    accent: 'from-indigo-500 to-violet-500',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    id: 'poll-bankruptcy',
    question: 'Will a major tech company go bankrupt?',
    categoryTag: 'Companies & Business',
    accent: 'from-blue-500 to-cyan-500',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    id: 'poll-design',
    question: 'Will AI sharply cut graphic design demand?',
    categoryTag: 'Artificial Intelligence',
    accent: 'from-fuchsia-500 to-pink-500',
    badgeClass: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
  },
  {
    id: 'poll-math',
    question: 'Will there be a major math discovery?',
    categoryTag: 'Science & Mathematics',
    accent: 'from-teal-500 to-emerald-500',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
  },
];

// Vibrant per-category theme tokens
const CATEGORY_THEMES = {
  'cat-ai': {
    topBorder: 'border-t-indigo-500',
    hoverBorder: 'hover:border-indigo-300',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    iconBg: 'bg-indigo-100 text-indigo-700',
    bar: 'bg-gradient-to-r from-indigo-500 to-violet-500',
    textHover: 'group-hover:text-indigo-700',
    pill: 'bg-indigo-50 text-indigo-700',
    Icon: Cpu,
  },
  'cat-companies': {
    topBorder: 'border-t-blue-600',
    hoverBorder: 'hover:border-blue-300',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    iconBg: 'bg-blue-100 text-blue-700',
    bar: 'bg-gradient-to-r from-blue-600 to-sky-500',
    textHover: 'group-hover:text-blue-700',
    pill: 'bg-blue-50 text-blue-700',
    Icon: Building2,
  },
  'cat-science': {
    topBorder: 'border-t-teal-500',
    hoverBorder: 'hover:border-teal-300',
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    iconBg: 'bg-teal-100 text-teal-700',
    bar: 'bg-gradient-to-r from-teal-500 to-emerald-400',
    textHover: 'group-hover:text-teal-700',
    pill: 'bg-teal-50 text-teal-700',
    Icon: FlaskConical,
  },
  'cat-tech': {
    topBorder: 'border-t-amber-500',
    hoverBorder: 'hover:border-amber-300',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    iconBg: 'bg-amber-100 text-amber-700',
    bar: 'bg-gradient-to-r from-amber-500 to-orange-500',
    textHover: 'group-hover:text-amber-700',
    pill: 'bg-amber-50 text-amber-800',
    Icon: Lightbulb,
  },
  'cat-economy': {
    topBorder: 'border-t-emerald-500',
    hoverBorder: 'hover:border-emerald-300',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconBg: 'bg-emerald-100 text-emerald-700',
    bar: 'bg-gradient-to-r from-emerald-500 to-green-400',
    textHover: 'group-hover:text-emerald-700',
    pill: 'bg-emerald-50 text-emerald-700',
    Icon: TrendingUp,
  },
  'cat-politics': {
    topBorder: 'border-t-fuchsia-500',
    hoverBorder: 'hover:border-fuchsia-300',
    badge: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
    iconBg: 'bg-fuchsia-100 text-fuchsia-700',
    bar: 'bg-gradient-to-r from-fuchsia-500 to-pink-500',
    textHover: 'group-hover:text-fuchsia-700',
    pill: 'bg-fuchsia-50 text-fuchsia-700',
    Icon: Landmark,
  },
  'cat-space': {
    topBorder: 'border-t-cyan-500',
    hoverBorder: 'hover:border-cyan-300',
    badge: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    iconBg: 'bg-cyan-100 text-cyan-700',
    bar: 'bg-gradient-to-r from-cyan-500 to-sky-400',
    textHover: 'group-hover:text-cyan-700',
    pill: 'bg-cyan-50 text-cyan-800',
    Icon: Rocket,
  },
  'cat-society': {
    topBorder: 'border-t-rose-500',
    hoverBorder: 'hover:border-rose-300',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    iconBg: 'bg-rose-100 text-rose-700',
    bar: 'bg-gradient-to-r from-rose-500 to-pink-400',
    textHover: 'group-hover:text-rose-700',
    pill: 'bg-rose-50 text-rose-700',
    Icon: Heart,
  },
  'cat-other': {
    topBorder: 'border-t-purple-500',
    hoverBorder: 'hover:border-purple-300',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    iconBg: 'bg-purple-100 text-purple-700',
    bar: 'bg-gradient-to-r from-purple-500 to-slate-500',
    textHover: 'group-hover:text-purple-700',
    pill: 'bg-purple-50 text-purple-700',
    Icon: Compass,
  },
};

const getTheme = (catId) => CATEGORY_THEMES[catId] || CATEGORY_THEMES['cat-other'];

// ============================================================================
// Helper Utilities
// ============================================================================
function buildShareUrl(text) {
  const url = typeof window !== 'undefined' ? window.location.href : '';
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    text
  )}&url=${encodeURIComponent(url)}`;
}

function getOrCreateClientSessionId(fallbackUid) {
  if (typeof window === 'undefined') return fallbackUid || 'anon';
  try {
    let id = window.localStorage.getItem('predictions_2027_session_id');
    if (!id) {
      id =
        fallbackUid ||
        (typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `anon-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
      window.localStorage.setItem('predictions_2027_session_id', id);
    }
    return id;
  } catch {
    return fallbackUid || 'anon';
  }
}

function formatTimestamp(ts) {
  if (!ts) return 'Just now';
  try {
    const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Recent';
  }
}

async function analyzePredictionWithGemini({
  predictionText,
  explanationText,
  manualCategoryId,
  categories,
  existingGroups,
}) {
  const apiKey = '';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

  const categoryList = categories.map((c) => `${c.id}: ${c.name}`).join('\n');
  const groupList =
    existingGroups.length > 0
      ? existingGroups
          .filter((g) => g.status !== 'rejected')
          .map((g) => `${g.id} [${g.categoryId}]: ${g.title}`)
          .join('\n')
      : 'None yet.';

  const prompt = `You are a strict research archivist for "The 2027 Future Predictions Project".
Analyze the following user prediction and return ONLY a valid JSON object.

Prediction: "${predictionText}"
Explanation: "${explanationText || 'None provided'}"
User-selected category: "${manualCategoryId || 'auto'}"

Available Categories:
${categoryList}

Existing Groups:
${groupList}

Rules:
- Preserve semantic precision. For example, predicting a company will go bankrupt is NOT the same as predicting its stock price will fall.
- Only match an existing group if it expresses the exact same underlying idea (confidence >= 0.72).
- Otherwise propose a concise new group title.
- If uncertain or unusual, set matchType to "needs_review" and suggestedCategoryId to "cat-other".

Return JSON with exact keys:
{
  "suggestedCategoryId": "string",
  "matchType": "existing_group" | "new_group" | "needs_review",
  "matchedGroupId": "string or null",
  "proposedGroupTitle": "string",
  "confidence": 0.0,
  "reasoning": "brief explanation"
}`;

  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      });
      if (!response.ok) throw new Error(`AI API error: ${response.status}`);
      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error('Empty AI response');
      return JSON.parse(rawText);
    } catch (err) {
      lastError = err;
      if (attempt < 2) {
        await new Promise((res) => setTimeout(res, 1000 * Math.pow(2, attempt)));
      }
    }
  }
  throw lastError;
}

// ============================================================================
// Reusable UI Components
// ============================================================================
function Toast({ toast, onClose }) {
  if (!toast) return null;
  const styles =
    toast.type === 'error'
      ? 'bg-red-50 border-red-200 text-red-900'
      : toast.type === 'warning'
      ? 'bg-amber-50 border-amber-200 text-amber-900'
      : 'bg-emerald-50 border-emerald-200 text-emerald-900';

  const Icon =
    toast.type === 'error'
      ? AlertCircle
      : toast.type === 'warning'
      ? Info
      : CheckCircle2;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-md w-full px-4 sm:px-0">
      <div
        className={`flex items-start gap-3 p-4 rounded-lg border shadow-sm ${styles}`}
        role="status"
      >
        <Icon className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="flex-1 text-sm font-medium leading-relaxed">{toast.message}</div>
        <button
          onClick={onClose}
          className="text-current opacity-60 hover:opacity-100 p-0.5"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function ConfirmModal({ modal, onCancel, onConfirm }) {
  if (!modal) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="bg-white border border-slate-200 rounded-xl shadow-xl max-w-md w-full p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-2">{modal.title}</h3>
        <p className="text-sm text-slate-600 leading-relaxed mb-6">{modal.message}</p>
        <div className="flex items-center justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${
              modal.destructive
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-blue-700 hover:bg-blue-800'
            }`}
          >
            {modal.confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ShareDisclaimerBanner() {
  return (
    <div className="flex items-start gap-2.5 px-4 py-3 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs sm:text-sm text-slate-700">
      <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
      <p>
        <span className="font-semibold text-slate-900">Methodological note:</span>{' '}
        Percentages represent the share of submitted votes and predictions,{' '}
        <span className="font-semibold text-slate-900">NOT</span> the probability that an
        event will actually happen. All entries are anonymous.
      </p>
    </div>
  );
}

// ============================================================================
// Main Application Component
// ============================================================================
export default function App() {
  // Auth & loading state
  const [user, setUser] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  // Firestore collections
  const [categories, setCategories] = useState([]);
  const [groups, setGroups] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [votes, setVotes] = useState([]);

  // Navigation state ('overview' | 'categories' | 'category' | 'submit' | 'methodology' | 'admin')
  const [activeView, setActiveView] = useState('overview');
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);

  // UI feedback
  const [toast, setToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);

  // Admin gate (lightweight owner passkey gate — default '2027admin')
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [adminPasskeyInput, setAdminPasskeyInput] = useState('');
  const [adminAuthError, setAdminAuthError] = useState('');

  // Show toast helper
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 5000);
  }, []);

  // --------------------------------------------------------------------------
  // 1. One-time Auth Initialization (RULE 3)
  // --------------------------------------------------------------------------
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth error:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // --------------------------------------------------------------------------
  // 2. Real-time Firestore Listeners (Guarded by user)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!user) return;

    let seededOnce = false;

    const unsubCategories = onSnapshot(
      getPublicCollection('categories'),
      async (snapshot) => {
        if (snapshot.empty && !seededOnce) {
          seededOnce = true;
          try {
            // Seed ONLY the 9 default categories — zero fake predictions or groups
            for (const cat of DEFAULT_CATEGORIES) {
              await setDoc(getPublicDoc('categories', cat.id), cat);
            }
          } catch (err) {
            console.error('Error seeding categories:', err);
          }
          return;
        }
        const list = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
        setCategories(list);
      },
      (err) => {
        console.error('Categories snapshot error:', err);
      }
    );

    const unsubGroups = onSnapshot(
      getPublicCollection('groups'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setGroups(list);
      },
      (err) => {
        console.error('Groups snapshot error:', err);
      }
    );

    const unsubSubmissions = onSnapshot(
      getPublicCollection('submissions'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setSubmissions(list);
        setLoadingData(false);
      },
      (err) => {
        console.error('Submissions snapshot error:', err);
        setLoadingData(false);
      }
    );

    const unsubVotes = onSnapshot(
      getPublicCollection('votes'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setVotes(list);
      },
      (err) => {
        console.error('Votes snapshot error:', err);
      }
    );

    return () => {
      unsubCategories();
      unsubGroups();
      unsubSubmissions();
      unsubVotes();
    };
  }, [user]);

  // --------------------------------------------------------------------------
  // Derived Live Statistics (Publicly counted = non-spam submissions)
  // --------------------------------------------------------------------------
  const activeSubmissions = useMemo(
    () => submissions.filter((s) => s.reviewStatus !== 'spam'),
    [submissions]
  );

  const stats = useMemo(() => {
    const totalPredictions = activeSubmissions.length;
    const uniqueParticipants = new Set(
      activeSubmissions.map((s) => s.participantId).filter(Boolean)
    ).size;

    const categoryCounts = {};
    const categoryGroupCounts = {};
    for (const c of categories) {
      categoryCounts[c.id] = 0;
      categoryGroupCounts[c.id] = new Set();
    }

    for (const sub of activeSubmissions) {
      if (categoryCounts[sub.categoryId] !== undefined) {
        categoryCounts[sub.categoryId] += 1;
        if (sub.groupId) {
          categoryGroupCounts[sub.categoryId].add(sub.groupId);
        }
      }
    }

    const activeGroupIds = new Set(
      activeSubmissions.map((s) => s.groupId).filter(Boolean)
    );
    const categoriesCovered = Object.values(categoryCounts).filter((n) => n > 0).length;

    return {
      totalPredictions,
      uniqueParticipants,
      activeGroupsCount: activeGroupIds.size,
      categoriesCovered,
      categoryCounts,
      categoryGroupCounts,
    };
  }, [activeSubmissions, categories]);

  // Navigation helpers
  const openCategory = (categoryId) => {
    setSelectedCategoryId(categoryId);
    setActiveView('category');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigate = (view) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId) || null;

  // --------------------------------------------------------------------------
  // Render
  // --------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#FAFBFF] text-[#0F172A] flex flex-col font-sans antialiased">
      {/* Vibrant Gradient Accent Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-fuchsia-500 to-amber-500" />

      {/* Sticky Minimal Editorial Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            onClick={() => navigate('overview')}
            className="flex items-center gap-2.5 text-left group shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white flex items-center justify-center font-bold text-xs tracking-tight shadow-xs group-hover:scale-105 transition-transform">
              27
            </div>
            <div className="leading-tight">
              <div className="text-sm sm:text-base font-semibold tracking-tight text-slate-900">
                The 2027 Future Predictions Project
              </div>
              <div className="hidden sm:block text-[11px] text-slate-500">
                Anonymous public forecasting archive
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'categories', label: 'Categories' },
              { id: 'submit', label: 'Submit' },
              { id: 'methodology', label: 'Methodology' },
              { id: 'admin', label: 'Admin' },
            ].map((item) => {
              const isActive =
                activeView === item.id ||
                (activeView === 'category' && item.id === 'categories');
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Share on X button */}
          <a
            href={buildShareUrl(
              'Explore & contribute anonymously to The 2027 Future Predictions Project — vote on quick pulse questions and share your own 2027 expectations.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-indigo-200 bg-indigo-50/60 text-indigo-800 hover:bg-indigo-100/70 transition-colors shrink-0"
          >
            <Share2 className="w-3.5 h-3.5 text-indigo-600" />
            <span>Share on X</span>
          </a>
        </div>

        {/* Mobile Navigation Strip */}
        <div className="md:hidden border-t border-slate-100 overflow-x-auto">
          <div className="flex items-center gap-1 px-4 py-2 min-w-max">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'categories', label: 'Categories' },
              { id: 'submit', label: 'Submit' },
              { id: 'methodology', label: 'Methodology' },
              { id: 'admin', label: 'Admin' },
            ].map((item) => {
              const isActive =
                activeView === item.id ||
                (activeView === 'category' && item.id === 'categories');
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Follow @CalypsoThehorse Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <p className="text-slate-200">
            Want daily updates & top 2027 results? Follow{' '}
            <span className="font-semibold text-white">@CalypsoThehorse</span> on X.
          </p>
          <a
            href="https://twitter.com/intent/follow?screen_name=CalypsoThehorse"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-slate-900 font-semibold text-xs hover:bg-indigo-50 transition-colors shrink-0"
          >
            <span>Follow @CalypsoThehorse</span>
          </a>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {loadingData ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-500">
            <RefreshCw className="w-6 h-6 animate-spin mb-3 text-blue-700" />
            <p className="text-sm font-medium">Loading live archive data…</p>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            <div className="flex-1 w-full min-w-0">
            {activeView === 'overview' && (
              <OverviewView
                user={user}
                categories={categories}
                stats={stats}
                votes={votes}
                onNavigate={navigate}
                onOpenCategory={openCategory}
                showToast={showToast}
              />
            )}

            {activeView === 'categories' && (
              <CategoriesDirectoryView
                categories={categories}
                groups={groups}
                activeSubmissions={activeSubmissions}
                stats={stats}
                onOpenCategory={openCategory}
                onNavigate={navigate}
              />
            )}

            {activeView === 'category' && selectedCategory && (
              <CategoryDetailView
                category={selectedCategory}
                groups={groups}
                activeSubmissions={activeSubmissions}
                totalPredictions={stats.totalPredictions}
                onBack={() => navigate('overview')}
                onSubmitClick={() => navigate('submit')}
              />
            )}

            {activeView === 'submit' && (
              <SubmitView
                user={user}
                categories={categories}
                groups={groups}
                submissions={submissions}
                onSuccess={(catId) => {
                  showToast(
                    'Your prediction has been archived verbatim and analyzed by AI.',
                    'success'
                  );
                  if (catId) {
                    openCategory(catId);
                  } else {
                    navigate('overview');
                  }
                }}
                onError={(msg) => showToast(msg, 'error')}
                onWarning={(msg) => showToast(msg, 'warning')}
              />
            )}

            {activeView === 'methodology' && <MethodologyView onNavigate={navigate} />}

            {activeView === 'admin' && (
              <AdminView
                isUnlocked={isAdminUnlocked}
                passkeyInput={adminPasskeyInput}
                setPasskeyInput={setAdminPasskeyInput}
                authError={adminAuthError}
                onUnlock={(e) => {
                  e.preventDefault();
                  if (adminPasskeyInput.trim() === '2027admin') {
                    setIsAdminUnlocked(true);
                    setAdminAuthError('');
                    setAdminPasskeyInput('');
                  } else {
                    setAdminAuthError('Incorrect passkey. Demo owner passkey: 2027admin');
                  }
                }}
                onLock={() => setIsAdminUnlocked(false)}
                categories={categories}
                groups={groups}
                submissions={submissions}
                stats={stats}
                showToast={showToast}
                setConfirmModal={setConfirmModal}
              />
            )}
            </div>

            {/* Sidebar Ad Space (Desktop) & Follow Card */}
            <aside className="w-full lg:w-64 shrink-0 space-y-4 lg:sticky lg:top-24">
              <div className="bg-white border border-indigo-100 rounded-xl p-4 shadow-xs text-center">
                <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
                  Follow the Project
                </div>
                <p className="text-sm font-bold text-slate-900">@CalypsoThehorse</p>
                <p className="text-xs text-slate-500 mt-1 mb-3">
                  Get weekly highlights of the most interesting 2027 predictions.
                </p>
                <a
                  href="https://twitter.com/intent/follow?screen_name=CalypsoThehorse"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
                >
                  Follow on X
                </a>
              </div>

              <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-4 min-h-[250px] flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-2">
                  Advertisement
                </span>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Sidebar ad slot ready for Google AdSense or direct sponsors.
                </p>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <p className="font-medium text-slate-700">
              The 2027 Future Predictions Project
            </p>
            <p className="mt-1">
              An open, independent research archive. All original user wording is preserved
              verbatim. Share percentages reflect submission volume, not event probability.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('methodology')}
              className="hover:text-slate-900 underline underline-offset-2"
            >
              Methodology
            </button>
            <button
              onClick={() => navigate('submit')}
              className="hover:text-slate-900 underline underline-offset-2"
            >
              Submit a Prediction
            </button>
            <button
              onClick={() => navigate('admin')}
              className="hover:text-slate-900 underline underline-offset-2"
            >
              Admin
            </button>
          </div>
        </div>
      </footer>

      {/* Global Toast & Confirm Modal */}
      <Toast toast={toast} onClose={() => setToast(null)} />
      <ConfirmModal
        modal={confirmModal}
        onCancel={() => setConfirmModal(null)}
        onConfirm={async () => {
          const fn = confirmModal?.onConfirm;
          setConfirmModal(null);
          if (fn) await fn();
        }}
      />
    </div>
  );
}

// ============================================================================
// VIEW 1: Overview Dashboard (with Quick 2027 Pulse Vote)
// ============================================================================
function OverviewView({
  user,
  categories,
  stats,
  votes,
  onNavigate,
  onOpenCategory,
  showToast,
}) {
  const isEmpty = stats.totalPredictions === 0;
  const voterId = getOrCreateClientSessionId(user?.uid);
  const [submittingPollId, setSubmittingPollId] = useState(null);

  // Aggregate live votes per poll and track current user's vote
  const pollStats = useMemo(() => {
    const map = {};
    for (const poll of PULSE_POLLS) {
      map[poll.id] = { yes: 0, no: 0, unsure: 0, total: 0, userChoice: null };
    }
    for (const v of votes) {
      if (!map[v.pollId]) continue;
      if (v.choice === 'yes' || v.choice === 'no' || v.choice === 'unsure') {
        map[v.pollId][v.choice] += 1;
        map[v.pollId].total += 1;
      }
      if (v.voterId && v.voterId === voterId) {
        map[v.pollId].userChoice = v.choice;
      }
    }
    return map;
  }, [votes, voterId]);

  const handleVote = async (pollId, choice) => {
    if (!user) {
      showToast('Connection is initializing. Please try again in a moment.', 'warning');
      return;
    }
    if (pollStats[pollId]?.userChoice) {
      showToast('You have already voted on this question.', 'warning');
      return;
    }
    setSubmittingPollId(pollId);
    try {
      const voteDocId = `${pollId}_${voterId}`;
      await setDoc(getPublicDoc('votes', voteDocId), {
        pollId,
        choice,
        voterId,
        createdAt: serverTimestamp(),
      });
      showToast('Anonymous vote recorded. Thank you!', 'success');
    } catch (err) {
      console.error('Vote error:', err);
      showToast('Could not save your vote. Please try again.', 'error');
    } finally {
      setSubmittingPollId(null);
    }
  };

  return (
    <div className="space-y-9">
      {/* Vibrant Editorial Hero */}
      <section className="relative overflow-hidden bg-white border border-indigo-100 rounded-2xl p-6 sm:p-10 shadow-xs">
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-br from-indigo-200/40 via-fuchsia-200/40 to-amber-200/30 blur-3xl" />
        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-indigo-50 to-fuchsia-50 text-indigo-800 border border-indigo-200/70 text-xs font-semibold mb-4">
            <EyeOff className="w-3.5 h-3.5 text-fuchsia-600" />
            <span>100% Anonymous Public Forecasting Archive · 2027</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
            What do people expect to happen in{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-amber-500 bg-clip-text text-transparent">
              2027?
            </span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            A bright, open space to vote on key questions and share your personal,
            free-form predictions about 2027. Everything is completely anonymous — no
            identities revealed, no accounts required.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('submit')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold hover:from-indigo-700 hover:to-violet-700 transition-all shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Write Your Own Prediction</span>
            </button>
            <button
              onClick={() => onNavigate('methodology')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-medium hover:border-indigo-200 hover:text-indigo-700 transition-colors"
            >
              <span>How it works</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>
      </section>

      {/* Quick 2027 Pulse Vote Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-fuchsia-600 mb-1">
              <Vote className="w-3.5 h-3.5" />
              <span>Instant Anonymous Poll</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Quick 2027 Pulse Vote
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Tap once to cast an anonymous vote and see live results immediately.
            </p>
          </div>
          <button
            onClick={() => onNavigate('submit')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:text-indigo-800 self-start sm:self-auto"
          >
            <span>Prefer free-form? Write your own</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PULSE_POLLS.map((poll) => {
            const p = pollStats[poll.id] || {
              yes: 0,
              no: 0,
              unsure: 0,
              total: 0,
              userChoice: null,
            };
            const hasVoted = Boolean(p.userChoice);
            const isBusy = submittingPollId === poll.id;

            const pct = (n) => (p.total > 0 ? Math.round((n / p.total) * 100) : 0);

            return (
              <div
                key={poll.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:border-indigo-200 transition-colors flex flex-col justify-between"
              >
                <div className={`h-1 w-full bg-gradient-to-r ${poll.accent}`} />
                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${poll.badgeClass} mb-2`}
                      >
                        {poll.categoryTag}
                      </span>
                      <h3 className="text-base font-semibold text-slate-900 leading-snug">
                        {poll.question}
                      </h3>
                    </div>
                    <span className="text-xs text-slate-500 tabular-nums shrink-0 mt-1">
                      {p.total} {p.total === 1 ? 'vote' : 'votes'}
                    </span>
                  </div>

                  {!hasVoted ? (
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleVote(poll.id, 'yes')}
                        className="py-2 rounded-lg border border-emerald-200 bg-emerald-50/70 text-emerald-800 text-sm font-semibold hover:bg-emerald-100 transition-colors disabled:opacity-50"
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleVote(poll.id, 'no')}
                        className="py-2 rounded-lg border border-rose-200 bg-rose-50/70 text-rose-800 text-sm font-semibold hover:bg-rose-100 transition-colors disabled:opacity-50"
                      >
                        No
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleVote(poll.id, 'unsure')}
                        className="py-2 rounded-lg border border-amber-200 bg-amber-50/70 text-amber-800 text-sm font-semibold hover:bg-amber-100 transition-colors disabled:opacity-50"
                      >
                        Unsure
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {[
                        {
                          key: 'yes',
                          label: 'Yes',
                          count: p.yes,
                          bar: 'bg-emerald-500',
                          text: 'text-emerald-700',
                        },
                        {
                          key: 'no',
                          label: 'No',
                          count: p.no,
                          bar: 'bg-rose-500',
                          text: 'text-rose-700',
                        },
                        {
                          key: 'unsure',
                          label: 'Unsure',
                          count: p.unsure,
                          bar: 'bg-amber-500',
                          text: 'text-amber-700',
                        },
                      ].map((opt) => {
                        const percentage = pct(opt.count);
                        const isMine = p.userChoice === opt.key;
                        return (
                          <div key={opt.key} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-slate-700 flex items-center gap-1.5">
                                {opt.label}
                                {isMine && (
                                  <span
                                    className={`text-[10px] font-semibold px-1.5 py-0.2 rounded bg-slate-100 ${opt.text}`}
                                  >
                                    Your vote
                                  </span>
                                )}
                              </span>
                              <span className="tabular-nums font-semibold text-slate-800">
                                {percentage}% ({opt.count})
                              </span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${opt.bar}`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Honest Empty State Notice (only shown when DB has 0 predictions) */}
      {isEmpty && (
        <section className="bg-white border border-dashed border-indigo-200 rounded-2xl p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
            <FileText className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            0 free-form predictions submitted yet
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            Be the first to share a personal prediction for 2027. Everything is posted
            anonymously and we never fabricate submissions.
          </p>
          <button
            onClick={() => onNavigate('submit')}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white text-sm font-semibold hover:opacity-95 transition-opacity"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Submit the first prediction</span>
          </button>
        </section>
      )}

      {/* Live Metrics Strip */}
      <section className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Total Predictions"
            value={stats.totalPredictions}
            icon={<FileText className="w-4 h-4 text-indigo-600" />}
            accent="bg-indigo-50 border-indigo-100"
          />
          <MetricCard
            label="Unique Participants"
            value={stats.uniqueParticipants}
            icon={<Users className="w-4 h-4 text-teal-600" />}
            accent="bg-teal-50 border-teal-100"
          />
          <MetricCard
            label="Active Groups"
            value={stats.activeGroupsCount}
            icon={<Layers className="w-4 h-4 text-fuchsia-600" />}
            accent="bg-fuchsia-50 border-fuchsia-100"
          />
          <MetricCard
            label="Categories Covered"
            value={`${stats.categoriesCovered} / ${categories.length || 9}`}
            icon={<FolderOpen className="w-4 h-4 text-amber-600" />}
            accent="bg-amber-50 border-amber-100"
          />
        </div>

        <ShareDisclaimerBanner />
      </section>

      {/* 9 Colorful Category Cards */}
      <section>
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Explore by Category
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Eight primary research domains plus Other / Unclassified.
            </p>
          </div>
          <button
            onClick={() => onNavigate('categories')}
            className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-indigo-700 hover:text-indigo-800"
          >
            <span>Directory view</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => {
            const theme = getTheme(cat.id);
            const Icon = theme.Icon;
            const count = stats.categoryCounts[cat.id] || 0;
            const groupCount = stats.categoryGroupCounts[cat.id]?.size || 0;
            const pct =
              stats.totalPredictions > 0
                ? ((count / stats.totalPredictions) * 100).toFixed(1)
                : '0.0';

            return (
              <button
                key={cat.id}
                onClick={() => onOpenCategory(cat.id)}
                className={`text-left bg-white border border-slate-200 border-t-4 ${theme.topBorder} ${theme.hoverBorder} rounded-xl p-5 hover:shadow-md transition-all flex flex-col justify-between group`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center ${theme.iconBg}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span
                      className={`text-xs font-semibold tabular-nums px-2.5 py-0.5 rounded-full border ${theme.badge}`}
                    >
                      {pct}%
                    </span>
                  </div>
                  <h3
                    className={`text-base font-semibold text-slate-900 transition-colors ${theme.textHover}`}
                  >
                    {cat.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-5">
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-3">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${theme.bar}`}
                      style={{ width: `${Math.min(parseFloat(pct), 100)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="tabular-nums font-semibold text-slate-700">
                      {count} {count === 1 ? 'prediction' : 'predictions'}
                    </span>
                    <span className="tabular-nums">
                      {groupCount} {groupCount === 1 ? 'group' : 'groups'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function MetricCard({ label, value, icon, accent = 'bg-slate-50 border-slate-100' }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          {label}
        </span>
        <div
          className={`w-7 h-7 rounded-lg border flex items-center justify-center ${accent}`}
        >
          {icon}
        </div>
      </div>
      <div className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
        {value}
      </div>
    </div>
  );
}

// ============================================================================
// VIEW 2: Categories Directory View
// ============================================================================
function CategoriesDirectoryView({
  categories,
  groups,
  activeSubmissions,
  stats,
  onOpenCategory,
  onNavigate,
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Categories
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Browse all 9 research domains and their highest-volume prediction groups.
          </p>
        </div>
        <button
          onClick={() => onNavigate('submit')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-medium hover:bg-blue-800 transition-colors self-start"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Submit a Prediction</span>
        </button>
      </div>

      <ShareDisclaimerBanner />

      <div className="space-y-4">
        {categories.map((cat) => {
          const count = stats.categoryCounts[cat.id] || 0;
          const pct =
            stats.totalPredictions > 0
              ? ((count / stats.totalPredictions) * 100).toFixed(1)
              : '0.0';

          const catGroups = groups
            .filter((g) => g.categoryId === cat.id && g.status !== 'rejected')
            .map((g) => ({
              ...g,
              count: activeSubmissions.filter((s) => s.groupId === g.id).length,
            }))
            .filter((g) => g.count > 0)
            .sort((a, b) => b.count - a.count)
            .slice(0, 3);

          return (
            <div
              key={cat.id}
              className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <button
                    onClick={() => onOpenCategory(cat.id)}
                    className="text-lg font-semibold text-slate-900 hover:text-blue-700 transition-colors text-left"
                  >
                    {cat.name}
                  </button>
                  <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                    {cat.description}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div className="text-lg font-bold text-slate-900 tabular-nums">
                      {count}
                    </div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      {pct}% of total
                    </div>
                  </div>
                  <button
                    onClick={() => onOpenCategory(cat.id)}
                    className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1"
                  >
                    <span>Open</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {catGroups.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                    Top groups
                  </div>
                  <ul className="space-y-1.5">
                    {catGroups.map((g) => (
                      <li
                        key={g.id}
                        className="flex items-center justify-between text-sm text-slate-700"
                      >
                        <span className="truncate pr-4">{g.title}</span>
                        <span className="text-xs text-slate-500 tabular-nums shrink-0">
                          {g.count} {g.count === 1 ? 'submission' : 'submissions'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// VIEW 3: Individual Category Page
// ============================================================================
function CategoryDetailView({
  category,
  groups,
  activeSubmissions,
  totalPredictions,
  onBack,
  onSubmitClick,
}) {
  const [expandedGroupIds, setExpandedGroupIds] = useState(new Set());

  const categorySubmissions = useMemo(
    () => activeSubmissions.filter((s) => s.categoryId === category.id),
    [activeSubmissions, category.id]
  );

  const rankedGroups = useMemo(() => {
    const relevant = groups.filter(
      (g) => g.categoryId === category.id && g.status !== 'rejected'
    );
    return relevant
      .map((g) => {
        const items = categorySubmissions
          .filter((s) => s.groupId === g.id)
          .sort((a, b) => {
            const ta = a.createdAt?.toMillis?.() || 0;
            const tb = b.createdAt?.toMillis?.() || 0;
            return tb - ta;
          });
        return { ...g, items, count: items.length };
      })
      .filter((g) => g.count > 0)
      .sort((a, b) => b.count - a.count);
  }, [groups, category.id, categorySubmissions]);

  const ungroupedSubmissions = useMemo(
    () =>
      categorySubmissions.filter(
        (s) => !s.groupId || !rankedGroups.some((g) => g.id === s.groupId)
      ),
    [categorySubmissions, rankedGroups]
  );

  const sharePctOfAll =
    totalPredictions > 0
      ? ((categorySubmissions.length / totalPredictions) * 100).toFixed(1)
      : '0.0';

  const toggleGroup = (id) => {
    setExpandedGroupIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Overview</span>
      </button>

      {/* Category Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {category.name}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              {category.description}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={buildShareUrl(
                `See what people are predicting for 2027 in "${category.name}" on The 2027 Future Predictions Project.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share this category on X</span>
            </a>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap gap-6 text-sm">
          <div>
            <span className="text-slate-500">Submissions: </span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {categorySubmissions.length}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Share of all predictions: </span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {sharePctOfAll}%
            </span>
          </div>
          <div>
            <span className="text-slate-500">Groups: </span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {rankedGroups.length}
            </span>
          </div>
        </div>
      </div>

      <ShareDisclaimerBanner />

      {/* Ranked Prediction Groups */}
      {rankedGroups.length === 0 && ungroupedSubmissions.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center">
          <h3 className="text-base font-semibold text-slate-900">
            No predictions in {category.name} yet
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Be the first to contribute a prediction to this category.
          </p>
          <button
            onClick={onSubmitClick}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 text-white text-sm font-medium hover:bg-blue-800"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Submit a Prediction</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {rankedGroups.map((group, idx) => {
            const isExpanded = expandedGroupIds.has(group.id);
            const pctOfAll =
              totalPredictions > 0
                ? ((group.count / totalPredictions) * 100).toFixed(1)
                : '0.0';
            const pctOfCat =
              categorySubmissions.length > 0
                ? ((group.count / categorySubmissions.length) * 100).toFixed(1)
                : '0.0';

            return (
              <div
                key={group.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => toggleGroup(group.id)}
                  className="w-full text-left p-5 flex items-start justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="text-sm font-semibold text-slate-400 tabular-nums mt-0.5">
                      {idx + 1}.
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-slate-900 leading-snug">
                          {group.title}
                        </h3>
                        {group.status === 'needs_review' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
                            Needs Review
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 tabular-nums">
                        <span className="font-medium text-slate-700">
                          {group.count}{' '}
                          {group.count === 1 ? 'submission' : 'submissions'}
                        </span>
                        <span>{pctOfAll}% of all predictions</span>
                        <span>{pctOfCat}% of category</span>
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 mt-1 text-slate-400">
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 space-y-3">
                    <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Original verbatim submissions ({group.items.length})
                    </div>
                    {group.items.map((sub) => (
                      <div
                        key={sub.id}
                        className="bg-white border border-slate-200 rounded-lg p-4"
                      >
                        <p className="text-sm text-slate-900 leading-relaxed font-medium">
                          “{sub.predictionText}”
                        </p>
                        {sub.explanationText && (
                          <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                            {sub.explanationText}
                          </p>
                        )}
                        <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <EyeOff className="w-3 h-3" />
                            Anonymous
                          </span>
                          <span>{formatTimestamp(sub.createdAt)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {ungroupedSubmissions.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Unclassified / Pending Grouping ({ungroupedSubmissions.length})
              </div>
              {ungroupedSubmissions.map((sub) => (
                <div
                  key={sub.id}
                  className="border border-slate-200 rounded-lg p-4 bg-slate-50/50"
                >
                  <p className="text-sm text-slate-900 font-medium">
                    “{sub.predictionText}”
                  </p>
                  {sub.explanationText && (
                    <p className="mt-1 text-xs text-slate-600">{sub.explanationText}</p>
                  )}
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <EyeOff className="w-3 h-3" />
                      Anonymous
                    </span>
                    <span>{formatTimestamp(sub.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// VIEW 4: Submit a Prediction
// ============================================================================
function SubmitView({
  user,
  categories,
  groups,
  submissions,
  onSuccess,
  onError,
  onWarning,
}) {
  const [mode, setMode] = useState('custom'); // 'suggested' | 'custom'
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [predictionText, setPredictionText] = useState('');
  const [explanationText, setExplanationText] = useState('');
  const [categoryChoice, setCategoryChoice] = useState('auto'); // 'auto' or categoryId
  const [displayName, setDisplayName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSelectTopic = (topic) => {
    setSelectedTopic(topic);
    setMode('suggested');
    setCategoryChoice(topic.categoryId);
    setPredictionText('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      onError('Connection is still initializing. Please try again in a moment.');
      return;
    }

    const cleanPrediction = predictionText.trim();
    const cleanExplanation = explanationText.trim();
    const cleanName = displayName.trim() || 'Anonymous';

    if (cleanPrediction.length < 10) {
      onError('Please write a prediction between 10 and 300 characters.');
      return;
    }
    if (cleanPrediction.length > 300) {
      onError('Please keep your prediction under 300 characters.');
      return;
    }

    // Duplicate & spam check against recent submissions
    const participantId = getOrCreateClientSessionId(user.uid);
    const normalizedNew = cleanPrediction.toLowerCase().replace(/\s+/g, ' ');
    const isDuplicate = submissions.some(
      (s) =>
        s.predictionText?.toLowerCase().replace(/\s+/g, ' ') === normalizedNew
    );
    if (isDuplicate) {
      onError(
        'This exact prediction has already been submitted. Please submit an original prediction or slightly refine your wording.'
      );
      return;
    }

    setSubmitting(true);
    try {
      let finalCategoryId = categoryChoice === 'auto' ? 'cat-other' : categoryChoice;
      let finalGroupId = null;
      let reviewStatus = 'approved';
      let aiReasoning = '';
      let aiConfidence = 0;

      // Run AI semantic categorization & grouping
      try {
        const aiResult = await analyzePredictionWithGemini({
          predictionText: cleanPrediction,
          explanationText: cleanExplanation,
          manualCategoryId: categoryChoice === 'auto' ? null : categoryChoice,
          categories,
          existingGroups: groups,
        });

        aiReasoning = aiResult.reasoning || '';
        aiConfidence = typeof aiResult.confidence === 'number' ? aiResult.confidence : 0;

        // Validate category exists
        const validCat = categories.find((c) => c.id === aiResult.suggestedCategoryId);
        if (categoryChoice === 'auto' && validCat) {
          finalCategoryId = validCat.id;
        }

        if (
          aiResult.matchType === 'existing_group' &&
          aiResult.matchedGroupId &&
          aiConfidence >= 0.72
        ) {
          const matched = groups.find(
            (g) => g.id === aiResult.matchedGroupId && g.status !== 'rejected'
          );
          if (matched) {
            finalGroupId = matched.id;
            finalCategoryId = matched.categoryId;
            reviewStatus = 'approved';
          }
        }

        if (!finalGroupId) {
          const groupTitle =
            (aiResult.proposedGroupTitle || '').trim() ||
            cleanPrediction.slice(0, 60);
          const groupStatus =
            aiResult.matchType === 'needs_review' || aiConfidence < 0.55
              ? 'needs_review'
              : 'approved';

          reviewStatus = groupStatus;
          if (groupStatus === 'needs_review' && categoryChoice === 'auto') {
            finalCategoryId = 'cat-other';
          }

          const newGroupRef = await addDoc(getPublicCollection('groups'), {
            title: groupTitle,
            categoryId: finalCategoryId,
            status: groupStatus,
            createdBy: 'ai',
            createdAt: serverTimestamp(),
          });
          finalGroupId = newGroupRef.id;
        }
      } catch (aiErr) {
        // Graceful fallback: NEVER lose the user's submission if AI fails
        console.warn('AI grouping fallback:', aiErr);
        reviewStatus = 'needs_review';
        if (categoryChoice === 'auto') finalCategoryId = 'cat-other';
        const fallbackGroupRef = await addDoc(getPublicCollection('groups'), {
          title: cleanPrediction.slice(0, 70),
          categoryId: finalCategoryId,
          status: 'needs_review',
          createdBy: 'fallback',
          createdAt: serverTimestamp(),
        });
        finalGroupId = fallbackGroupRef.id;
        onWarning(
          'Your prediction was saved verbatim and queued for manual review because AI grouping was temporarily unavailable.'
        );
      }

      // Store exact verbatim user text in Firestore
      await addDoc(getPublicCollection('submissions'), {
        predictionText: cleanPrediction,
        explanationText: cleanExplanation,
        categoryId: finalCategoryId,
        groupId: finalGroupId,
        displayName: cleanName,
        participantId,
        suggestedTopicId: selectedTopic?.id || null,
        reviewStatus,
        aiReasoning,
        aiConfidence,
        createdAt: serverTimestamp(),
      });

      onSuccess(finalCategoryId);
    } catch (err) {
      console.error('Submit error:', err);
      onError('Could not save your prediction. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Submit a 2027 Prediction
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Posted anonymously — your identity is never revealed. Your exact wording is
          permanently preserved in the archive.
        </p>
      </div>

      <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-900">
        <EyeOff className="w-4 h-4 text-emerald-700 shrink-0" />
        <span>
          <span className="font-semibold">Privacy guarantee:</span> All public cards
          display <span className="font-semibold">Anonymous</span> so everyone can share
          honest expectations freely.
        </span>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            setMode('suggested');
          }}
          className={`text-left p-4 rounded-xl border transition-all ${
            mode === 'suggested'
              ? 'border-blue-700 bg-blue-50/40 ring-1 ring-blue-700'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="text-xs font-semibold uppercase tracking-wider text-blue-700">
            Option A
          </div>
          <div className="text-sm font-semibold text-slate-900 mt-1">
            Choose a suggested topic
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            Start from a prompt, then write your own prediction.
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('custom');
            setSelectedTopic(null);
          }}
          className={`text-left p-4 rounded-xl border transition-all ${
            mode === 'custom'
              ? 'border-blue-700 bg-blue-50/40 ring-1 ring-blue-700'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div className="text-xs font-semibold uppercase tracking-wider text-blue-700">
            Option B
          </div>
          <div className="text-sm font-semibold text-slate-900 mt-1">
            Write your own prediction
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            Any original prediction about 2027, common or unusual.
          </div>
        </button>
      </div>

      {/* Suggested Topics List */}
      {mode === 'suggested' && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wider px-1">
            Select a prompt to inspire your prediction
          </div>
          {SUGGESTED_TOPICS.map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => handleSelectTopic(topic)}
              className={`w-full text-left p-3 rounded-lg border text-sm transition-colors ${
                selectedTopic?.id === topic.id
                  ? 'border-blue-600 bg-blue-50 text-blue-900 font-medium'
                  : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50 text-slate-800'
              }`}
            >
              <div>{topic.prompt}</div>
              <div className="text-xs text-slate-500 mt-0.5 font-normal">
                {topic.hint}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Submission Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        {selectedTopic && (
          <div className="text-xs bg-blue-50 border border-blue-100 text-blue-800 px-3 py-2 rounded-lg">
            Prompt context: <span className="font-medium">{selectedTopic.prompt}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="predictionText"
            className="block text-sm font-medium text-slate-900 mb-1.5"
          >
            Your Prediction <span className="text-red-600">*</span>
          </label>
          <textarea
            id="predictionText"
            rows={3}
            required
            maxLength={300}
            value={predictionText}
            onChange={(e) => setPredictionText(e.target.value)}
            placeholder="Example: AI tools will significantly reduce entry-level demand for traditional graphic designers in 2027."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
          />
          <div className="flex items-center justify-between mt-1.5 text-xs text-slate-500">
            <span>Preserved verbatim in the database.</span>
            <span className="tabular-nums">{predictionText.length} / 300</span>
          </div>
        </div>

        <div>
          <label
            htmlFor="explanationText"
            className="block text-sm font-medium text-slate-900 mb-1.5"
          >
            Short explanation <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <textarea
            id="explanationText"
            rows={2}
            maxLength={500}
            value={explanationText}
            onChange={(e) => setExplanationText(e.target.value)}
            placeholder="Why do you expect this to happen? Add brief context or reasoning."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="categoryChoice"
              className="block text-sm font-medium text-slate-900 mb-1.5"
            >
              Category
            </label>
            <select
              id="categoryChoice"
              value={categoryChoice}
              onChange={(e) => setCategoryChoice(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
            >
              <option value="auto">Let AI suggest automatically</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-900 mb-1.5">
              Public Attribution
            </label>
            <div className="w-full rounded-lg border border-emerald-200 bg-emerald-50/60 px-3.5 py-2 text-sm text-emerald-900 flex items-center gap-2">
              <EyeOff className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="font-medium">Anonymous Contributor</span>
            </div>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-blue-700" />
            <span>AI assists with categorization and semantic grouping on submit.</span>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Analyzing & Saving…</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Submit Prediction</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

// ============================================================================
// VIEW 5: Methodology & AI Grouping Transparency
// ============================================================================
function MethodologyView({ onNavigate }) {
  const sections = [
    {
      title: '1. Share of predictions ≠ probability',
      body: 'Every percentage displayed on The 2027 Future Predictions Project represents the share of submitted predictions within the archive. It does NOT represent the statistical probability that an event will actually happen.',
    },
    {
      title: '2. Verbatim preservation',
      body: 'AI is used exclusively to suggest categories and organize similar submissions into research groups. We never overwrite, summarize away, or replace a contributor’s original wording. Clicking any group reveals every original submission.',
    },
    {
      title: '3. Semantic similarity & strict anti-false-merge rules',
      body: 'When a prediction is submitted, the AI compares it semantically against existing groups in that category. It is explicitly instructed not to merge meaningfully different claims — for example, predicting a company will go bankrupt is NOT the same as predicting its stock price will fall.',
    },
    {
      title: '4. Uncertain matches & Other / Unclassified',
      body: 'If the AI cannot confidently assign a prediction to an existing group or one of the eight primary categories, it creates a separate group flagged as "Needs Review" or routes it to "Other / Unclassified" so a human moderator can inspect it.',
    },
    {
      title: '5. Duplicate & spam prevention',
      body: 'Before saving, submissions are checked against existing entries to prevent exact duplicates and spam. Unique participants are counted accurately using anonymous session identifiers rather than fabricated numbers.',
    },
    {
      title: '6. Human moderation & final control',
      body: 'The AI assists with organization, but the project owner retains full editorial control via the private Admin & Moderation Dashboard to rename groups, merge or split clusters, move predictions between categories, and remove abusive entries.',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Methodology & AI Transparency
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600">
          How The 2027 Future Predictions Project collects, groups, and moderates public
          expectations.
        </p>
      </div>

      <ShareDisclaimerBanner />

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {sections.map((sec) => (
          <div key={sec.title} className="p-6">
            <h2 className="text-base font-semibold text-slate-900">{sec.title}</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{sec.body}</p>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => onNavigate('submit')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Contribute a Prediction</span>
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// VIEW 6: Private Admin & Moderation Dashboard
// ============================================================================
function AdminView({
  isUnlocked,
  passkeyInput,
  setPasskeyInput,
  authError,
  onUnlock,
  onLock,
  categories,
  groups,
  submissions,
  stats,
  showToast,
  setConfirmModal,
}) {
  const [tab, setTab] = useState('submissions'); // 'submissions' | 'groups' | 'categories'
  const [subFilter, setSubFilter] = useState('all'); // 'all' | 'needs_review' | 'other' | 'spam'
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [editingGroupTitle, setEditingGroupTitle] = useState('');
  const [mergeSourceId, setMergeSourceId] = useState('');
  const [mergeTargetId, setMergeTargetId] = useState('');

  if (!isUnlocked) {
    return (
      <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-8 mt-8">
        <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center mb-4">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">Admin & Moderation</h1>
        <p className="text-sm text-slate-600 mt-1 mb-5">
          Enter the owner passkey to review submissions, manage AI-generated groups, and
          edit categories.
        </p>
        <form onSubmit={onUnlock} className="space-y-4">
          <div>
            <label
              htmlFor="adminPasskey"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Passkey
            </label>
            <input
              id="adminPasskey"
              type="password"
              value={passkeyInput}
              onChange={(e) => setPasskeyInput(e.target.value)}
              placeholder="Enter passkey (default: 2027admin)"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
          </div>
          {authError && (
            <p className="text-xs text-red-600 font-medium">{authError}</p>
          )}
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
          >
            Unlock Admin Dashboard
          </button>
        </form>
      </div>
    );
  }

  const filteredSubmissions = submissions
    .filter((s) => {
      if (subFilter === 'needs_review') return s.reviewStatus === 'needs_review';
      if (subFilter === 'other') return s.categoryId === 'cat-other';
      if (subFilter === 'spam') return s.reviewStatus === 'spam';
      return true;
    })
    .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));

  const updateSubmission = async (id, data, msg) => {
    try {
      await updateDoc(getPublicDoc('submissions', id), data);
      showToast(msg || 'Submission updated.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to update submission.', 'error');
    }
  };

  const deleteSubmission = (id) => {
    setConfirmModal({
      title: 'Delete submission?',
      message: 'This permanently removes the submission from the database.',
      confirmLabel: 'Delete',
      destructive: true,
      onConfirm: async () => {
        try {
          await deleteDoc(getPublicDoc('submissions', id));
          showToast('Submission deleted.', 'success');
        } catch (err) {
          console.error(err);
          showToast('Failed to delete submission.', 'error');
        }
      },
    });
  };

  const handleRenameGroup = async (groupId) => {
    const trimmed = editingGroupTitle.trim();
    if (!trimmed) return;
    try {
      await updateDoc(getPublicDoc('groups', groupId), { title: trimmed });
      setEditingGroupId(null);
      setEditingGroupTitle('');
      showToast('Group title updated.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to rename group.', 'error');
    }
  };

  const handleMergeGroups = async () => {
    if (!mergeSourceId || !mergeTargetId || mergeSourceId === mergeTargetId) {
      showToast('Select two different groups to merge.', 'warning');
      return;
    }
    const targetGroup = groups.find((g) => g.id === mergeTargetId);
    if (!targetGroup) return;

    setConfirmModal({
      title: 'Merge groups?',
      message: `All submissions from the source group will be moved into "${targetGroup.title}" and the source group will be removed.`,
      confirmLabel: 'Merge Groups',
      onConfirm: async () => {
        try {
          const affected = submissions.filter((s) => s.groupId === mergeSourceId);
          for (const sub of affected) {
            await updateDoc(getPublicDoc('submissions', sub.id), {
              groupId: targetGroup.id,
              categoryId: targetGroup.categoryId,
            });
          }
          await deleteDoc(getPublicDoc('groups', mergeSourceId));
          setMergeSourceId('');
          setMergeTargetId('');
          showToast('Groups merged successfully.', 'success');
        } catch (err) {
          console.error(err);
          showToast('Failed to merge groups.', 'error');
        }
      },
    });
  };

  const handleSplitSubmission = async (sub) => {
    try {
      const newGroupRef = await addDoc(getPublicCollection('groups'), {
        title: sub.predictionText.slice(0, 65),
        categoryId: sub.categoryId,
        status: 'approved',
        createdBy: 'admin_split',
        createdAt: serverTimestamp(),
      });
      await updateDoc(getPublicDoc('submissions', sub.id), {
        groupId: newGroupRef.id,
        reviewStatus: 'approved',
      });
      showToast('Submission split into its own new group.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to split submission.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Admin & Moderation Dashboard
          </h1>
          <p className="text-sm text-slate-600">
            Review submissions, edit AI-generated groups, and manage categories.
          </p>
        </div>
        <button
          onClick={onLock}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 self-start"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Lock Admin</span>
        </button>
      </div>

      {/* Live summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Active Predictions</div>
          <div className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
            {stats.totalPredictions}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Needs Review</div>
          <div className="text-xl font-bold text-amber-700 tabular-nums mt-0.5">
            {submissions.filter((s) => s.reviewStatus === 'needs_review').length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">In Other</div>
          <div className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
            {submissions.filter((s) => s.categoryId === 'cat-other').length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Spam / Removed</div>
          <div className="text-xl font-bold text-red-700 tabular-nums mt-0.5">
            {submissions.filter((s) => s.reviewStatus === 'spam').length}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200">
        {[
          { id: 'submissions', label: 'Submissions Review' },
          { id: 'groups', label: 'Manage Groups' },
          { id: 'categories', label: 'Categories' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t.id
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Submissions Review */}
      {tab === 'submissions' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'needs_review', label: 'Pending / Needs Review' },
              { id: 'other', label: 'Other / Unclassified' },
              { id: 'spam', label: 'Spam' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setSubFilter(f.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium border ${
                  subFilter === f.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredSubmissions.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-sm text-slate-500">
              No submissions match this filter.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSubmissions.map((sub) => (
                <div
                  key={sub.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="max-w-2xl">
                      <p className="text-sm font-medium text-slate-900">
                        “{sub.predictionText}”
                      </p>
                      {sub.explanationText && (
                        <p className="text-xs text-slate-600 mt-1">
                          {sub.explanationText}
                        </p>
                      )}
                      <div className="mt-1.5 text-[11px] text-slate-400">
                        By {sub.displayName || 'Anonymous'} ·{' '}
                        {formatTimestamp(sub.createdAt)}
                        {sub.aiReasoning && ` · AI note: ${sub.aiReasoning}`}
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                        sub.reviewStatus === 'spam'
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : sub.reviewStatus === 'needs_review'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}
                    >
                      {sub.reviewStatus || 'approved'}
                    </span>
                  </div>

                  {/* Controls */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                    <select
                      value={sub.categoryId}
                      onChange={(e) =>
                        updateSubmission(
                          sub.id,
                          { categoryId: e.target.value },
                          'Moved to new category.'
                        )
                      }
                      className="text-xs rounded border border-slate-200 px-2 py-1.5 bg-white text-slate-700"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => handleSplitSubmission(sub)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-200 bg-white text-xs text-slate-700 hover:bg-slate-50"
                      title="Split into a new group"
                    >
                      <Split className="w-3 h-3" />
                      <span>New group</span>
                    </button>

                    <button
                      onClick={() =>
                        updateSubmission(
                          sub.id,
                          { reviewStatus: 'approved' },
                          'Marked as Approved.'
                        )
                      }
                      className="px-2.5 py-1.5 rounded border border-emerald-200 bg-emerald-50 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                    >
                      Approve
                    </button>

                    <button
                      onClick={() =>
                        updateSubmission(
                          sub.id,
                          { reviewStatus: 'spam' },
                          'Marked as Spam (excluded from public stats).'
                        )
                      }
                      className="px-2.5 py-1.5 rounded border border-amber-200 bg-amber-50 text-xs font-medium text-amber-800 hover:bg-amber-100"
                    >
                      Spam
                    </button>

                    <button
                      onClick={() => deleteSubmission(sub.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-red-200 bg-white text-xs font-medium text-red-700 hover:bg-red-50 ml-auto"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Manage Groups */}
      {tab === 'groups' && (
        <div className="space-y-6">
          {/* Merge Tool */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <GitMerge className="w-4 h-4 text-blue-700" />
              <span>Merge two groups</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={mergeSourceId}
                onChange={(e) => setMergeSourceId(e.target.value)}
                className="text-xs rounded-lg border border-slate-300 px-3 py-2 bg-white"
              >
                <option value="">Source group (will be removed)</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
              <select
                value={mergeTargetId}
                onChange={(e) => setMergeTargetId(e.target.value)}
                className="text-xs rounded-lg border border-slate-300 px-3 py-2 bg-white"
              >
                <option value="">Target group (keeps submissions)</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
              <button
                onClick={handleMergeGroups}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
              >
                Merge Selected
              </button>
            </div>
          </div>

          {/* Groups List */}
          {groups.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-sm text-slate-500">
              No prediction groups created yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {groups.map((g) => {
                const count = submissions.filter(
                  (s) => s.groupId === g.id && s.reviewStatus !== 'spam'
                ).length;
                const isEditing = editingGroupId === g.id;
                const catName =
                  categories.find((c) => c.id === g.categoryId)?.name || 'Unknown';

                return (
                  <div
                    key={g.id}
                    className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editingGroupTitle}
                            onChange={(e) => setEditingGroupTitle(e.target.value)}
                            className="flex-1 text-sm rounded border border-slate-300 px-2.5 py-1"
                          />
                          <button
                            onClick={() => handleRenameGroup(g.id)}
                            className="px-2.5 py-1 rounded bg-blue-700 text-white text-xs font-medium"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingGroupId(null)}
                            className="px-2 py-1 text-xs text-slate-500"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="text-sm font-semibold text-slate-900">
                            {g.title}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {catName} · {count} active{' '}
                            {count === 1 ? 'submission' : 'submissions'} · Status:{' '}
                            {g.status || 'approved'}
                          </div>
                        </>
                      )}
                    </div>

                    {!isEditing && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => {
                            setEditingGroupId(g.id);
                            setEditingGroupTitle(g.title);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-xs text-slate-700 hover:bg-slate-50"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Rename</span>
                        </button>
                        <button
                          onClick={async () => {
                            const nextStatus =
                              g.status === 'approved' ? 'needs_review' : 'approved';
                            await updateDoc(getPublicDoc('groups', g.id), {
                              status: nextStatus,
                            });
                            showToast(`Group marked as ${nextStatus}.`);
                          }}
                          className="px-2.5 py-1 rounded border border-slate-200 text-xs text-slate-700 hover:bg-slate-50"
                        >
                          {g.status === 'approved' ? 'Flag Review' : 'Approve'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Editable Categories */}
      {tab === 'categories' && (
        <div className="space-y-3">
          {categories.map((cat) => (
            <CategoryEditorRow
              key={cat.id}
              category={cat}
              onSave={async (name, description) => {
                try {
                  await updateDoc(getPublicDoc('categories', cat.id), {
                    name,
                    description,
                  });
                  showToast('Category updated.', 'success');
                } catch (err) {
                  console.error(err);
                  showToast('Failed to update category.', 'error');
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CategoryEditorRow({ category, onSave }) {
  const [name, setName] = useState(category.name);
  const [description, setDescription] = useState(category.description);
  const [dirty, setDirty] = useState(false);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setDirty(true);
          }}
          className="text-sm font-medium rounded-lg border border-slate-300 px-3 py-1.5"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setDirty(true);
          }}
          className="sm:col-span-2 text-xs rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700"
        />
      </div>
      {dirty && (
        <div className="flex justify-end">
          <button
            onClick={async () => {
              await onSave(name.trim() || category.name, description.trim());
              setDirty(false);
            }}
            className="px-3 py-1.5 rounded-md bg-blue-700 text-white text-xs font-medium hover:bg-blue-800"
          >
            Save changes
          </button>
        </div>
      )}
    </div>
  );
}
