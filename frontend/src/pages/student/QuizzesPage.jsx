import { useMemo, useState } from "react";
import {
  Target,
  CheckCircle2,
  Trophy,
  ChartNoAxesColumnIncreasing,
  Search,
  Database,
  Laptop,
  Cpu,
  Code2,
  Calculator,
  BrainCircuit,
  Clock3,
  CircleHelp,
  X,
  Layers,
  Grid3X3,
  Filter,
  Play,
  Info,
  GraduationCap,
} from "lucide-react";
import { PageBanner, StatCard, PortalTabs, EmptyState } from "../../components/student/PortalUI";

const quizzes = [
  { id: "QZ-DBMS-01", title: "DBMS Practice Quiz", subject: "DBMS", questions: 25, duration: 30, difficulty: "Medium", icon: Database, tone: "violet" },
  { id: "QZ-OS-01", title: "Operating Systems Quiz", subject: "Operating Systems", questions: 20, duration: 25, difficulty: "Easy", icon: Laptop, tone: "purple" },
  { id: "QZ-CN-01", title: "Computer Networks Quiz", subject: "Computer Networks", questions: 30, duration: 40, difficulty: "Hard", icon: Cpu, tone: "purple" },
  { id: "QZ-DS-01", title: "Data Structures Quiz", subject: "Data Structures", questions: 25, duration: 30, difficulty: "Medium", icon: Code2, tone: "purple" },
  { id: "QZ-APT-01", title: "Aptitude Practice Quiz", subject: "Aptitude", questions: 15, duration: 20, difficulty: "Easy", icon: Calculator, tone: "purple" },
  { id: "QZ-LOG-01", title: "Logical Reasoning Quiz", subject: "Reasoning", questions: 20, duration: 25, difficulty: "Medium", icon: BrainCircuit, tone: "purple" },
];

const subjectOptions = [...new Set(quizzes.map((quiz) => quiz.subject))];

function QuizClipboardIcon({ size = 42, ...props }) {
  return (
    <svg width={size * 2.15} height={size * 2.15} viewBox="0 0 100 100" fill="none" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="quizClipboardBody" x1="12" y1="8" x2="82" y2="95" gradientUnits="userSpaceOnUse">
          <stop stopColor="#DCA7FF" />
          <stop offset=".34" stopColor="#9133F5" />
          <stop offset="1" stopColor="#3800A6" />
        </linearGradient>
        <linearGradient id="quizClipboardPaper" x1="25" y1="18" x2="76" y2="85" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#E9D8FF" />
        </linearGradient>
        <linearGradient id="quizPencil" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#FFF5A8" />
          <stop offset=".5" stopColor="#FFB323" />
          <stop offset="1" stopColor="#EF4E9B" />
        </linearGradient>
        <filter id="quizClipboardGlow" x="-25%" y="-25%" width="150%" height="160%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feColorMatrix in="blur" type="matrix" values="1 0 0 0 .36  0 1 0 0 .08  0 0 1 0 .9  0 0 0 .75 0" />
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g filter="url(#quizClipboardGlow)">
        <rect x="12" y="14" width="67" height="78" rx="9" fill="url(#quizClipboardBody)" stroke="#F1C8FF" strokeWidth="2" />
        <rect x="20" y="23" width="51" height="61" rx="4" fill="url(#quizClipboardPaper)" />
        <rect x="34" y="8" width="24" height="13" rx="5" fill="#A343F4" stroke="#FFE6FF" strokeWidth="2" />
        <circle cx="46" cy="13" r="2" fill="#F8DFFF" />
        <g stroke="#8F32E9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="m27 39 4 4 7-8" />
          <path d="M43 39h20" />
          <path d="m27 55 4 4 7-8" />
          <path d="M43 55h20" />
          <path d="m27 71 4 4 7-8" />
          <path d="M43 71h15" />
        </g>
        <g transform="translate(61 53) rotate(39)">
          <rect x="-5" y="-1" width="13" height="42" rx="3" fill="url(#quizPencil)" stroke="#FFF1A5" strokeWidth="1.2" />
          <path d="M-5 6h13" stroke="#FFF3D2" strokeWidth="2" />
          <path d="M-5 38 1.5 48 8 38" fill="#F5D2AD" stroke="#FFF0CD" strokeWidth="1" />
          <path d="M0 46 1.5 48 3 46" fill="#5D328C" />
        </g>
      </g>
    </svg>
  );
}

function QuizBannerArtwork() {
  return (
    <div className="banner-quiz-art quizzes-reference-art">
      <span className="quiz-art-star quiz-art-star-one">✦</span>
      <span className="quiz-art-star quiz-art-star-two">✧</span>
      <span className="quiz-art-star quiz-art-star-three">✦</span>
      <div className="quiz-art-cap-wrap"><GraduationCap size={94} strokeWidth={1.8} /></div>
      <div className="quiz-art-trophy-wrap"><Trophy size={105} strokeWidth={1.8} /></div>
      <div className="quiz-art-book-stack"><i /><i /><i /></div>
    </div>
  );
}

function QuizDetailsModal({ quiz, onClose }) {
  if (!quiz) return null;
  const Icon = quiz.icon;
  return (
    <div className="portal-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="portal-modal quiz-modal" role="dialog" aria-modal="true" aria-labelledby="quiz-modal-title" onMouseDown={(event) => event.stopPropagation()}>
        <button className="portal-modal-close" type="button" onClick={onClose} aria-label="Close"><X size={19} /></button>
        <div className={`quiz-card-icon ${quiz.tone}`}><Icon size={34} /></div>
        <span className="portal-eyebrow">PRACTICE QUIZ · SAMPLE CATALOGUE</span>
        <h2 id="quiz-modal-title">{quiz.title}</h2>
        <p>{quiz.subject} · {quiz.id}</p>
        <div className="quiz-modal-metrics">
          <span><CircleHelp size={17} /> {quiz.questions} questions</span>
          <span><Clock3 size={17} /> {quiz.duration} minutes</span>
          <span className={`difficulty-pill ${quiz.difficulty.toLowerCase()}`}>{quiz.difficulty}</span>
        </div>
        <div className="portal-info-callout"><Info size={17} /> The current frontend contains sample quiz catalogue entries only. A question set is not connected, so this preview cannot start or save an attempt.</div>
        <div className="portal-modal-actions">
          <button className="portal-button secondary" type="button" onClick={onClose}>Close</button>
          <button className="portal-button disabled" type="button" disabled>Question set unavailable</button>
        </div>
      </section>
    </div>
  );
}

export default function QuizzesPage() {
  const [view, setView] = useState("All Quizzes");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All Subjects");
  const [difficulty, setDifficulty] = useState("All Difficulties");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  const filtered = useMemo(() => quizzes.filter((quiz) => {
    const matchesSearch = `${quiz.title} ${quiz.subject}`.toLowerCase().includes(search.trim().toLowerCase());
    const matchesSubject = subject === "All Subjects" || quiz.subject === subject;
    const matchesDifficulty = difficulty === "All Difficulties" || quiz.difficulty === difficulty;
    return matchesSearch && matchesSubject && matchesDifficulty;
  }), [search, subject, difficulty]);

  const clearFilters = () => {
    setSubject("All Subjects");
    setDifficulty("All Difficulties");
    setSearch("");
    setView("All Quizzes");
  };

  return (
    <div className="portal-page quizzes-page quizzes-reference-page">
      <PageBanner
        icon={QuizClipboardIcon}
        eyebrow=""
        title="Practice"
        accent="Quizzes"
        description="Sharpen your concepts, test your knowledge, and boost your exam performance!"
        art={QuizBannerArtwork}
      />

      <div className="portal-stat-grid four-columns quiz-reference-stats">
        <StatCard icon={Target} value="24" label="Quizzes Attempted" tone="purple" />
        <StatCard icon={CheckCircle2} value="20" label="Quizzes Completed" tone="green" />
        <StatCard icon={Trophy} value="4" label="Best Streak" tone="gold" />
        <StatCard icon={ChartNoAxesColumnIncreasing} value="92%" label="Avg. Accuracy" tone="cyan" />
      </div>

      <div className="portal-toolbar quiz-toolbar quiz-reference-toolbar">
        <PortalTabs
          items={[
            { label: "All Quizzes", icon: Grid3X3 },
            { label: "By Subject", icon: Layers },
            { label: "By Difficulty", icon: ChartNoAxesColumnIncreasing },
          ]}
          value={view}
          onChange={(nextView) => {
            setView(nextView);
            if (nextView === "All Quizzes") clearFilters();
            if (nextView === "By Subject") setFilterOpen(true);
            if (nextView === "By Difficulty") setFilterOpen(true);
          }}
        />

        <div className="quiz-search-actions">
          <label className="portal-search quiz-reference-search">
            <Search size={23} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search quizzes..." aria-label="Search quizzes" />
            {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search"><X size={16} /></button>}
          </label>
          <div className="quiz-filter-wrap">
            <button
              type="button"
              className={`quiz-filter-button ${filterOpen ? "is-open" : ""}`}
              aria-label="Open quiz filters"
              aria-expanded={filterOpen}
              onClick={() => setFilterOpen((open) => !open)}
            >
              <Filter size={25} />
            </button>
            {filterOpen && (
              <div className="quiz-filter-popover">
                <div className="quiz-filter-popover-heading">
                  <strong>Filter Quizzes</strong>
                  <button type="button" onClick={() => setFilterOpen(false)} aria-label="Close filters"><X size={16} /></button>
                </div>
                <label>
                  <span>Subject</span>
                  <select value={subject} onChange={(event) => setSubject(event.target.value)}>
                    <option>All Subjects</option>
                    {subjectOptions.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>
                <label>
                  <span>Difficulty</span>
                  <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
                    <option>All Difficulties</option>
                    <option>Easy</option>
                    <option>Medium</option>
                    <option>Hard</option>
                  </select>
                </label>
                <div className="quiz-filter-popover-actions">
                  <button type="button" onClick={clearFilters}>Clear all</button>
                  <button type="button" onClick={() => setFilterOpen(false)}>Apply filters</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="quiz-card-grid quiz-reference-grid">
        {filtered.map((quiz) => {
          const Icon = quiz.icon;
          return (
            <article className="portal-quiz-card quiz-reference-card" key={quiz.id}>
              <div className={`quiz-card-icon ${quiz.tone}`}><Icon size={39} strokeWidth={2.1} /></div>
              <span className={`difficulty-pill ${quiz.difficulty.toLowerCase()}`}>{quiz.difficulty}</span>
              <div className="quiz-card-copy">
                <h2>{quiz.title}</h2>
                <p><Layers size={17} /> {quiz.subject}</p>
              </div>
              <div className="quiz-card-meta">
                <span><CircleHelp size={19} fill="currentColor" /> {quiz.questions} Questions</span>
                <span><Clock3 size={20} /> {quiz.duration} min</span>
              </div>
              <button type="button" className="quiz-start-button" onClick={() => setSelectedQuiz(quiz)}>
                <Play size={17} fill="currentColor" /> Start Quiz
              </button>
            </article>
          );
        })}
        {filtered.length === 0 && <EmptyState title="No quizzes found" description="Try a different keyword or remove one of the selected filters." />}
      </div>
      <QuizDetailsModal quiz={selectedQuiz} onClose={() => setSelectedQuiz(null)} />
    </div>
  );
}
