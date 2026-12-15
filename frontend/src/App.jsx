import { useEffect, useState } from "react";
import {
  Link,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcw, Sparkles } from "lucide-react";
import { KolamCorner, KolamMedallion } from "./components/KolamOrnament";
import { MasalaBoxGate } from "./components/MasalaBoxGate";
import IdentifySpice from "./identify_spice";
import Landing from "./landing";
import Responce from "./responce";

const BOX_OPEN_KEY = "dravya_ai_box_opened_v1";

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [uploadTriggerCount, setUploadTriggerCount] = useState(0);

  const [isBoxOpened, setIsBoxOpened] = useState(() => {
    if (location.pathname !== "/") return true;
    try {
      return sessionStorage.getItem(BOX_OPEN_KEY) === "true";
    } catch {
      return false;
    }
  });

  function handleOpenBox() {
    try {
      sessionStorage.setItem(BOX_OPEN_KEY, "true");
    } catch {
      // Ignore storage error
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    setIsBoxOpened(true);
  }

  function handleCloseBox() {
    try {
      sessionStorage.removeItem(BOX_OPEN_KEY);
    } catch {
      // Ignore storage error
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    setIsBoxOpened(false);
    if (location.pathname !== "/") {
      navigate("/");
    }
  }

  function handleTopIdentifyClick() {
    if (location.pathname !== "/") {
      navigate("/#classifier");
    } else {
      const el = document.getElementById("classifier");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    window.setTimeout(() => setUploadTriggerCount((c) => c + 1), 300);
  }

  return (
    <AnimatePresence mode="wait">
      {!isBoxOpened ? (
        <MasalaBoxGate key="closed-box-gate" onOpened={handleOpenBox} />
      ) : (
        <motion.div
          key="main-webpage"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="min-h-screen flex flex-col bg-parchment text-mud-ink overflow-x-hidden"
        >
          <ScrollManager />

          {/* Crisp 3-Zone Vintage Mud-Brown Top Bar */}
          <header className="sticky top-0 z-30 kolam-mud-surface border-b border-mud-800 text-parchment-light shadow-[0_8px_24px_-16px_rgba(24,12,6,0.75)]">
            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
              {/* Zone 1: Brand with South Indian Kolam emblem */}
              <button
                type="button"
                onClick={handleCloseBox}
                className="flex items-center gap-2 sm:gap-2.5 text-left shrink-0 cursor-pointer"
                title="Return to closed masala box"
              >
                <KolamMedallion className="w-7 h-7 sm:w-8 sm:h-8 text-lavender-300 shrink-0" />
                <div>
                  <span className="block font-display text-xl sm:text-2xl font-bold leading-none text-parchment-light tracking-tight">
                    Dravya AI
                  </span>
                  <span className="hidden sm:block text-[10px] font-mono uppercase tracking-[0.22em] text-mud-300 mt-0.5">
                    Indian Spice Intelligence
                  </span>
                </div>
              </button>

              {/* Zone 2: Minimal Desktop Navigation */}
              <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
                <Link
                  to="/#classifier"
                  className="text-sm text-mud-200 hover:text-lavender-200 transition-colors whitespace-nowrap"
                >
                  Identify Spice
                </Link>
                <Link
                  to="/#apothecary"
                  className="text-sm text-mud-200 hover:text-lavender-200 transition-colors whitespace-nowrap"
                >
                  AI Spice Guide
                </Link>
                <button
                  type="button"
                  onClick={handleCloseBox}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-mud-300 hover:text-lavender-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  Close Box
                </button>
              </nav>

              {/* Zone 3: Single Primary CTA */}
              <button
                type="button"
                onClick={handleTopIdentifyClick}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-lavender-500 hover:bg-lavender-400 border border-lavender-300/35 text-parchment-light text-[11px] sm:text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Identify Spice
              </button>
            </div>

            {/* Mobile Quick Navigation Strip */}
            <nav
              aria-label="Mobile navigation"
              className="md:hidden border-t border-mud-800/80 bg-mud-950/60 px-3 py-1.5 grid grid-cols-3 gap-1.5 text-center"
            >
              <Link
                to="/#classifier"
                className="py-1.5 text-[11px] font-mono uppercase tracking-wider text-parchment-light hover:text-lavender-200 active:bg-mud-900 rounded-xs"
              >
                Identify
              </Link>
              <Link
                to="/#apothecary"
                className="py-1.5 text-[11px] font-mono uppercase tracking-wider text-parchment-light hover:text-lavender-200 active:bg-mud-900 rounded-xs"
              >
                AI Guide
              </Link>
              <button
                type="button"
                onClick={handleCloseBox}
                className="py-1.5 inline-flex items-center justify-center gap-1 text-[11px] font-mono uppercase tracking-wider text-mud-300 hover:text-lavender-200 active:bg-mud-900 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Close Box
              </button>
            </nav>

            <div className="kolam-lace-border opacity-85" aria-hidden="true" />
          </header>

          {/* Compact Vintage Editorial Masthead Band */}
          <div className="border-b border-mud-300/80 bg-parchment-light/70 relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-7 relative flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
              <KolamCorner className="hidden xl:block w-10 h-10 text-mud-400/45 absolute top-2.5 left-2 pointer-events-none" />
              <KolamCorner className="hidden xl:block w-10 h-10 text-mud-400/45 absolute top-2.5 right-2 rotate-90 pointer-events-none" />

              <div className="flex items-center gap-3">
                <KolamMedallion className="w-8 h-8 sm:w-10 sm:h-10 text-lavender-600/80 shrink-0" />
                <div>
                  <p className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.2em] sm:tracking-[0.24em] text-mud-600">
                    Heritage Indian Spice Studio
                  </p>
                  <h1 className="text-xl sm:text-3xl font-semibold text-mud-ink leading-tight">
                    Indian Spice Recognition &amp; Culinary Lore
                  </h1>
                </div>
              </div>

              <p className="text-xs sm:text-sm italic text-mud-700 max-w-sm sm:text-right leading-relaxed">
                “Every aroma carries a harvest, a region, and a kitchen tradition.”
              </p>
            </div>
          </div>

          <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-14 space-y-10 sm:space-y-14 lg:space-y-16">
            <Routes>
              <Route
                path="/"
                element={<Landing uploadTriggerCount={uploadTriggerCount} />}
              />
              <Route
                path="/identify"
                element={<IdentifySpice uploadTriggerCount={uploadTriggerCount} />}
              />
              <Route path="/response" element={<Responce />} />
              <Route path="/responce" element={<Responce />} />
            </Routes>
          </main>

          {/* Crisp Vintage Mud-Brown Kolam Footer */}
          <footer className="kolam-mud-surface border-t border-mud-800 text-mud-200 mt-10">
            <div className="kolam-lace-border opacity-85" aria-hidden="true" />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <KolamMedallion className="w-7 h-7 text-lavender-300 shrink-0" />
                <p className="font-display text-xl text-parchment-light">
                  Dravya AI — Vintage Indian Spice Classifier
                </p>
              </div>
              <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-mud-300 text-center sm:text-right">
                Vintage Indian Spice Identification · AI Spice Guide
              </p>
            </div>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
