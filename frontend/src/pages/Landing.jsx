import { ArrowRight, Brain, GitBranch, Play, Sparkles, Target, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Button from "../components/ui/Button";

const container = { animate: { transition: { staggerChildren: 0.07 } } };
const item = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 } };

const features = [
  {
    icon: Brain,
    title: "Semantic Skill Matching",
    text: "Map resume skills to job intent with token overlap, semantic similarity, and role-aware matching.",
    tone: "violet",
  },
  {
    icon: GitBranch,
    title: "Syntax Analysis",
    text: "Inspect action verbs, bullet quality, and section structure to make every line sharper.",
    tone: "cyan",
  },
  {
    icon: Target,
    title: "Keyword Gap Finder",
    text: "Surface missing phrases from target roles before ATS filters or recruiters do.",
    tone: "emerald",
  },
];

const steps = ["Upload PDF", "Run NLP Pipeline", "View Insights"];

function HeroVisual() {
  return (
    <motion.div
      animate={{ y: [0, -16, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      className="relative mx-auto w-full max-w-md rounded-[36px] border border-white/10 bg-[#111118]/80 p-6 shadow-panel backdrop-blur-2xl glow-violet"
    >
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-cyan-400/20 blur-2xl" />
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Live Resume IQ</p>
          <h3 className="mt-2 font-display text-2xl font-semibold text-white">AI Scorecard</h3>
        </div>
        <Sparkles className="h-6 w-6 text-cyan-300" />
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-[160px_1fr] sm:items-center">
        <div className="relative h-40 w-40">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
            <defs>
              <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#A78BFA" />
                <stop offset="100%" stopColor="#06B6D4" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="48" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="12" />
            <circle cx="60" cy="60" r="48" fill="none" stroke="url(#scoreGradient)" strokeWidth="12" strokeLinecap="round" strokeDasharray="301" strokeDashoffset="39" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-5xl font-semibold text-white">87</span>
            <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Match</span>
          </div>
        </div>
        <div className="space-y-4">
          {["Python ✓", "React ✓", "SQL ✓"].map((chip) => (
            <span key={chip} className="mr-2 inline-flex rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-sm font-semibold text-emerald-200">
              {chip}
            </span>
          ))}
          <div className="space-y-3 pt-2">
            {[88, 76, 64].map((value, index) => (
              <div key={value} className="h-3 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${value}%` }}
                  transition={{ duration: 0.8, delay: index * 0.12 }}
                  className="h-full rounded-full bg-gradient-primary"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Landing() {
  return (
    <div className="page-shell overflow-hidden">
      <section className="relative px-4 py-8 sm:px-6 lg:px-8">
        <div className="absolute inset-0 gradient-aurora" />
        <motion.div animate={{ y: [0, -18, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} className="absolute left-10 top-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <motion.div animate={{ y: [0, 22, 0] }} transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }} className="absolute right-10 top-8 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />
        <motion.div animate={{ y: [0, -14, 0] }} transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }} className="absolute bottom-20 left-1/2 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <nav className="flex items-center justify-between py-4">
            <Link to="/" className="flex items-center gap-3">
              <span className="gradient-primary glow-violet flex h-11 w-11 items-center justify-center rounded-2xl">
                <Brain className="h-5 w-5 text-white" />
              </span>
              <span className="font-display text-2xl font-semibold text-white">Resume IQ</span>
            </Link>
            <div className="flex gap-3">
              <Link to="/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link to="/signup">
                <Button>Get Started</Button>
              </Link>
            </div>
          </nav>

          <motion.div variants={container} initial="initial" animate="animate" className="grid min-h-[720px] items-center gap-12 py-20 lg:grid-cols-[1.12fr_0.88fr]">
            <div>
              <motion.p variants={item} className="mb-4 text-sm uppercase tracking-[0.34em] text-cyan-300">
                NLP-powered resume intelligence
              </motion.p>
              <motion.h1 variants={item} className="font-display text-6xl font-semibold leading-[0.92] tracking-tight text-white md:text-7xl">
                Decode Your Resume with <span className="gradient-text">AI Precision</span>
              </motion.h1>
              <motion.p variants={item} className="mt-7 max-w-2xl text-lg leading-8 text-slate-400">
                Resume IQ turns TF-IDF scoring, named entity recognition, semantic matching, and action-verb analysis into clear resume insights you can act on in minutes.
              </motion.p>
              <motion.div variants={item} className="mt-9 flex flex-wrap gap-4">
                <Link to="/signup">
                  <Button className="h-14 rounded-xl px-7 text-base glow-violet">
                    Analyze My Resume
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Button variant="secondary" className="h-14 border-cyan-300/30 px-7 text-base text-cyan-100">
                  <Play className="mr-2 h-5 w-5" />
                  Watch Demo
                </Button>
              </motion.div>
            </div>
            <motion.div variants={item}>
              <HeroVisual />
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="overflow-hidden border-y border-white/10 bg-white/[0.03] py-4">
        <div className="animate-[shimmer_18s_linear_infinite] whitespace-nowrap bg-[linear-gradient(90deg,#a1a1aa,#a78bfa,#06b6d4,#a1a1aa)] bg-[length:200%_auto] bg-clip-text font-medium text-transparent">
          TF-IDF Scoring • Named Entity Recognition • Dependency Parsing • Word2Vec Similarity • Discourse Coherence • N-gram Gap Analysis • TF-IDF Scoring • Named Entity Recognition • Dependency Parsing • Word2Vec Similarity •
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text, tone }) => (
            <motion.div
              key={title}
              whileHover={{ y: -4, scale: 1.02 }}
              className={`glass-panel border-t-2 p-7 transition ${
                tone === "violet" ? "border-t-primary hover:shadow-violet" : tone === "cyan" ? "border-t-accent hover:shadow-cyan" : "border-t-emerald-400 hover:shadow-[0_0_40px_rgba(16,185,129,0.18)]"
              }`}
            >
              <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl ${tone === "violet" ? "bg-primary/15 text-violet-200" : tone === "cyan" ? "bg-accent/15 text-cyan-200" : "bg-emerald-400/15 text-emerald-200"}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-white">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-400">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#08080D] px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 className="section-title text-center">How Resume IQ Works</h2>
          <div className="relative mt-16 grid gap-8 md:grid-cols-3">
            <div className="absolute left-[16%] right-[16%] top-8 hidden border-t border-dashed border-primary/50 md:block" />
            {steps.map((step, index) => (
              <motion.div key={step} whileHover={{ y: -4 }} className="relative glass-panel p-7 text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] font-display text-2xl font-semibold gradient-text">
                  0{index + 1}
                </div>
                <h3 className="font-display text-2xl font-semibold text-white">{step}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-500">{index === 0 ? "Drop your PDF or DOCX resume into the analyzer." : index === 1 ? "Run parsing, scoring, keyword extraction, and semantic checks." : "Review fit, gaps, and specific next edits."}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative px-4 py-24 sm:px-6 lg:px-8">
        <div className="absolute inset-0 gradient-aurora" />
        <div className="relative mx-auto max-w-5xl rounded-[40px] border border-white/10 bg-white/[0.03] p-10 text-center backdrop-blur-2xl">
          <Upload className="mx-auto mb-5 h-10 w-10 text-cyan-300" />
          <h2 className="font-display text-4xl font-semibold text-white md:text-6xl">Ready to get hired faster?</h2>
          <p className="mx-auto mt-5 max-w-2xl text-slate-400">Upload a resume, run the NLP pipeline, and turn vague feedback into precise edits.</p>
          <Link to="/signup" className="mt-8 inline-flex">
            <Button className="h-14 px-8 text-base">Start Analyzing</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
