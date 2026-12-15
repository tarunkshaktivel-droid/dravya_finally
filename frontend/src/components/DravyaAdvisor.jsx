import { useEffect, useState } from "react";
import {
  BookOpen,
  Check,
  ChefHat,
  MessageSquare,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { getSpice, spices } from "../data/spices";
import { isVoiceSupported, speakText, stopSpiceVoice } from "../utils/spiceVoice";
import { KolamMedallion } from "./KolamOrnament";

const SUGGESTED_QUESTIONS = [
  "How do I tell fresh whole spices apart from older stock?",
  "In what order should whole spices go into hot tadka oil?",
  "How do I dry-roast whole spices without making them bitter?",
  "How should Indian whole spices be stored traditionally?",
];

const DISH_PRESETS = [
  "South Indian Sambar & Rasam Powder",
  "Fragrant Basmati Biryani or Pulao",
  "Slow-Cooked North Indian Garam Masala",
  "Comforting Ayurvedic Spiced Infusion / Kadha",
  "Pickles, Tempered Dals & Panch-Style Tadka",
];

function buildScholarReply(question, activeSpice) {
  const q = question.toLowerCase();

  if (q.includes("fresh") || q.includes("older") || q.includes("tell")) {
    return (
      "Fresh whole spices announce themselves through intact oils and crisp structure. " +
      "Pinch a green cardamom pod or black peppercorn: fresh pods feel slightly plump with dark, sticky seeds inside rather than pale chaff, " +
      "and peppercorn berries break cleanly with an immediate piney bite instead of dusty flatness. " +
      "Tejpata leaves should stay supple olive-brown rather than brittle and bleached."
    );
  }

  if (q.includes("tadka") || q.includes("order") || q.includes("oil")) {
    return (
      "Bloom spices from densest seed to lightest leaf in hot ghee or oil. " +
      "Start with whole pods and peppercorns (black cardamom, cracked green cardamom, black pepper) for 8-10 seconds so their thick coats release aromatic oils, " +
      "follow with delicate seeds like kala jeera for just 3-4 seconds so they puff without scorching, " +
      "drop crisp tejpata leaves next, and stir in ground turmeric last on lowered heat."
    );
  }

  if (q.includes("roast") || q.includes("dry-roast") || q.includes("bitter")) {
    return (
      "Keep the pan heavy-bottomed over medium-low heat and move spices constantly. " +
      "Dry-roast in order of size: peppercorns and cardamom pods first for 60-90 seconds until just fragrant, adding fine seeds like kala jeera only for the final 25 seconds. " +
      "Pull the pan off the flame before spices darken—volatile essential oils scorch rapidly at smoke point and leave ashiness."
    );
  }

  if (q.includes("store") || q.includes("storage") || q.includes("keep")) {
    return (
      "Traditional Indian kitchens protect volatile oils inside cool, opaque containers—ceramic bharani jars or tightly lidded steel dabbas kept away from stove steam. " +
      "Always buy spices whole rather than pre-ground whenever possible: green cardamom pods and whole black peppercorns preserve essential oils for 12-18 months, whereas ground powders fade within weeks."
    );
  }

  for (const s of spices) {
    const terms = [
      s.name.toLowerCase(),
      s.id.replace("-", " "),
      s.botanical.toLowerCase(),
      s.hindiName.toLowerCase(),
      s.sanskritName.toLowerCase(),
    ];
    if (terms.some((t) => q.includes(t))) {
      return (
        `${s.name} (${s.botanical}, ${s.hindiName} / ${s.sanskritName}) hails from ${s.origin} ` +
        `Sensory notes: ${s.aromaNotes}. Ayurvedic Rasa: ${s.ayurvedicRasa}. ` +
        `Best used in ${s.uses.join("; ").toLowerCase()}. Temper whole gently before adding liquids to extract full volatile aroma.`
      );
    }
  }

  if (activeSpice) {
    return (
      `Focusing on ${activeSpice.name} (${activeSpice.botanical}): ${activeSpice.importance} ` +
      `Its aroma leans toward ${activeSpice.aromaNotes.toLowerCase()} with ${activeSpice.ayurvedicRasa}. ` +
      `Roast whole gently on low heat, or bruise pods just before cooking in ghee. Uses include ${activeSpice.uses.join("; ").toLowerCase()}.`
    );
  }

  return (
    "Across India's seven classic masala dabba botanicals—Black Pepper, Green Cardamom, Black Cardamom, Tejpata, Kala Jeera, Turmeric, and Long Pepper—" +
    "balance sharpness (Katu) with aromatic warmth. Roast hardy berries and pods gently before delicate seeds, keep leaves whole during simmering, and bloom ground turmeric briefly off high heat."
  );
}

function buildMasalaFormula(selectedIds, dish, flavourProfile) {
  const chosen = spices.filter((s) => selectedIds.includes(s.id));
  const heavy = chosen.filter((s) =>
    ["black-pepper", "long-pepper", "black-cardamom", "green-cardamom"].includes(s.id),
  );
  const delicate = chosen.filter((s) => ["kala-jeera", "tejpata"].includes(s.id));
  const roots = chosen.filter((s) => s.id === "turmeric");

  const quantities = chosen.map((s, idx) => {
    if (s.id === "tejpata") return { spice: s, qty: "2 dried leaves, torn" };
    if (s.id === "turmeric") return { spice: s, qty: "1.5 tsp (finishing fold)" };
    if (s.id === "black-cardamom") return { spice: s, qty: "2 smoky pods (seeded)" };
    if (s.id === "green-cardamom") return { spice: s, qty: "5-6 whole green pods" };
    if (s.id === "kala-jeera") return { spice: s, qty: "1 tbsp slender seeds" };
    if (s.id === "long-pepper") return { spice: s, qty: "2-3 dried spikes" };
    return { spice: s, qty: idx === 0 ? "2 tbsp whole" : "1 tbsp whole" };
  });

  const steps = [];
  if (heavy.length > 0) {
    steps.push(
      `Warm a dry cast-iron pan over low flame and toast ${heavy.map((s) => s.name).join(", ")} for 75 seconds until glossy and fragrant.`,
    );
  }
  if (delicate.length > 0) {
    steps.push(
      `Drop heat to minimum and swirl in ${delicate.map((s) => s.name).join(", ")} for 25-30 seconds until leaves rustle and seeds pop lightly.`,
    );
  }
  steps.push(
    "Cool completely on a brass plate so residual moisture escapes, then grind in short pulses to keep volatile oils intact.",
  );
  if (roots.length > 0) {
    steps.push(
      "Fold in Turmeric off the heat at the end so its bright curcumin hue stays vibrant without scorching.",
    );
  }

  return {
    title: dish.includes("Masala") ? `Artisanal ${dish}` : `Bespoke ${dish} Blend`,
    dish,
    flavourNote:
      flavourProfile.trim() ||
      "Warm, layered aroma combining whole-seed clarity with slow culinary depth",
    quantities,
    steps,
    storageNote:
      "Store in an airtight amber glass or steel masala dabba; best aromatic potency within 6 weeks.",
  };
}

export function DravyaAdvisor({
  initialMode = "chat",
  activeSpiceId = null,
  preselectedBlendIds = [],
  onClearActiveSpice,
}) {
  const [mode, setMode] = useState(initialMode);
  const [input, setInput] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);

  const activeSpice = activeSpiceId ? getSpice(activeSpiceId) : null;

  const [messages, setMessages] = useState(() => [
    {
      id: "welcome",
      role: "assistant",
      text: "Welcome to the Dravya AI Correspondence desk. Ask about tempering order, dry-roasting temperatures, spice freshness, Ayurvedic rasa, or any of the seven masala dabba botanicals.",
    },
  ]);

  const [selectedBlendIds, setSelectedBlendIds] = useState(() =>
    preselectedBlendIds.length > 0
      ? preselectedBlendIds
      : ["black-pepper", "green-cardamom", "tejpata", "turmeric"],
  );
  const [dishPreset, setDishPreset] = useState(DISH_PRESETS[0]);
  const [flavourProfile, setFlavourProfile] = useState("");
  const [blendFormula, setBlendFormula] = useState(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (preselectedBlendIds.length > 0) {
      setSelectedBlendIds(preselectedBlendIds);
    }
  }, [preselectedBlendIds]);

  useEffect(() => {
    if (activeSpice) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ctx-${activeSpice.id}-${Date.now()}`,
          role: "assistant",
          text:
            `Loaded ${activeSpice.name} (${activeSpice.botanical}, Hindi: ${activeSpice.hindiName}). ` +
            `Ask me how to roast, temper, pair, or evaluate freshness for ${activeSpice.name}.`,
        },
      ]);
    }
  }, [activeSpice]);

  function handleAsk(questionText) {
    const clean = (questionText ?? input).trim();
    if (!clean) return;
    const reply = buildScholarReply(clean, activeSpice);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: clean },
      { id: `a-${Date.now() + 1}`, role: "assistant", text: reply },
    ]);
    if (!questionText) setInput("");
  }

  function toggleBlendSpice(id) {
    setSelectedBlendIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleComposeBlend() {
    if (selectedBlendIds.length === 0) return;
    setBlendFormula(buildMasalaFormula(selectedBlendIds, dishPreset, flavourProfile));
  }

  return (
    <section
      id="apothecary"
      aria-labelledby="guide-heading"
      className="scroll-mt-24 space-y-7"
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-mud-300 pb-5">
        <div>
          <p className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.22em] text-lavender-700">
            Dravya AI Culinary &amp; Ayurvedic Companion
          </p>
          <h2
            id="guide-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-mud-ink mt-1.5"
          >
            Dravya AI Guide
          </h2>
        </div>

        <div
          className="grid grid-cols-2 w-full sm:w-auto sm:inline-flex bg-parchment-light border border-mud-300 p-1 self-start md:self-auto"
          role="tablist"
          aria-label="Guide Mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "chat"}
            onClick={() => setMode("chat")}
            className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
              mode === "chat"
                ? "bg-lavender-600 text-parchment-light"
                : "text-mud-800 hover:bg-lavender-50"
            }`}
          >
            Ask Dravya AI
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "blend"}
            onClick={() => setMode("blend")}
            className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
              mode === "blend"
                ? "bg-lavender-600 text-parchment-light"
                : "text-mud-800 hover:bg-lavender-50"
            }`}
          >
            Masala Formula
          </button>
        </div>
      </div>

      {mode === "chat" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          {/* Left Column: Suggested Questions */}
          <aside className="lg:col-span-4 folio-frame p-6 space-y-4">
            <div className="border-b border-mud-200 pb-3 flex items-center justify-between">
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-lavender-700">
                Suggested Questions
              </p>
              <MessageSquare className="w-4 h-4 text-lavender-700" />
            </div>

            {activeSpice && (
              <div className="parchment-well p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-mono uppercase text-lavender-700">
                    Active Specimen
                  </p>
                  <p className="font-display text-lg font-semibold text-mud-ink truncate">
                    {activeSpice.name}
                  </p>
                </div>
                {onClearActiveSpice && (
                  <button
                    type="button"
                    onClick={onClearActiveSpice}
                    className="text-[11px] font-mono text-mud-600 hover:text-mud-ink cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            )}

            <div className="space-y-2.5">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleAsk(q)}
                  className="w-full text-left p-3.5 bg-parchment border border-mud-300 hover:border-lavender-500 hover:bg-lavender-50/55 text-sm text-mud-ink leading-snug transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-mud-200">
              <p className="text-[10px] font-mono uppercase tracking-wider text-mud-600 mb-2">
                Quick Spice Lookups
              </p>
              <div className="flex flex-wrap gap-1.5">
                {spices.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() =>
                      handleAsk(`Tell me about ${s.name} origin, rasa, and cooking tips.`)
                    }
                    className="px-2.5 py-1 border border-mud-300 bg-parchment-light hover:border-lavender-500 hover:bg-lavender-50 text-[11px] font-mono text-mud-800 cursor-pointer"
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Column: Dravya AI Correspondence */}
          <div className="lg:col-span-8 folio-frame p-4 sm:p-8 flex flex-col justify-between min-h-[360px] lg:min-h-[470px] space-y-5 relative overflow-hidden">
            <KolamMedallion className="w-40 h-40 text-lavender-400/10 -top-8 -right-8 absolute pointer-events-none" />

            <div className="flex items-center justify-between border-b border-mud-200 pb-3.5 relative z-10">
              <div className="flex items-center gap-2.5">
                <KolamMedallion className="w-6 h-6 text-lavender-600 shrink-0" />
                <div>
                  <h3 className="text-2xl font-semibold text-mud-ink leading-none">
                    Dravya AI Correspondence
                  </h3>
                  <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-lavender-700 mt-1">
                    Spice Scholar
                  </p>
                </div>
              </div>

              {isVoiceSupported() && (
                <button
                  type="button"
                  onClick={() => {
                    if (isSpeaking) {
                      stopSpiceVoice();
                      setIsSpeaking(false);
                    } else {
                      const lastAssistant = [...messages]
                        .reverse()
                        .find((m) => m.role === "assistant");
                      if (lastAssistant) {
                        speakText(lastAssistant.text, setIsSpeaking);
                      }
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-lavender-300 bg-lavender-50 hover:bg-lavender-100 text-[11px] font-mono uppercase tracking-wider text-lavender-700 cursor-pointer"
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      Read Reply
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="flex-1 space-y-3.5 max-h-[330px] overflow-y-auto pr-1 relative z-10">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.role === "user"
                      ? "ml-auto max-w-[85%] bg-mud-900 text-parchment-light px-4 py-3 text-sm leading-relaxed border border-mud-700"
                      : "parchment-well p-4 text-sm text-mud-ink leading-relaxed"
                  }
                >
                  {msg.role === "assistant" && (
                    <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-lavender-700 mb-1.5">
                      Spice Scholar · Note
                    </p>
                  )}
                  <p className={msg.role === "assistant" ? "vintage-dropcap" : ""}>
                    {msg.text}
                  </p>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAsk();
              }}
              className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-3 border-t border-mud-200 relative z-10"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about roasting, tadka, pairings, or Ayurvedic properties..."
                className="w-full sm:flex-1 min-w-0 bg-parchment border border-mud-300 focus:border-lavender-600 focus:outline-none px-3.5 sm:px-4 py-2.5 text-sm text-mud-ink placeholder:text-mud-600"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-lavender-600 hover:bg-lavender-700 disabled:bg-mud-300 disabled:text-mud-600 text-parchment-light text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                Ask
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          {/* Left Column: Select Spices & Dish */}
          <div className="lg:col-span-6 folio-frame p-6 sm:p-7 space-y-5">
            <div className="space-y-3">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-mud-700">
                1 · Select Spices From Dabba ({selectedBlendIds.length} Selected)
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {spices.map((spice) => {
                  const checked = selectedBlendIds.includes(spice.id);
                  return (
                    <button
                      key={spice.id}
                      type="button"
                      onClick={() => toggleBlendSpice(spice.id)}
                      className={`flex items-center justify-between gap-2.5 p-2.5 border text-left transition-colors cursor-pointer ${
                        checked
                          ? "bg-lavender-50 border-lavender-500 text-mud-ink"
                          : "bg-parchment border-mud-300 text-mud-700 hover:border-mud-400"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={spice.imageUrl}
                          alt={spice.name}
                          className="w-9 h-9 object-cover border border-mud-300 shrink-0"
                        />
                        <span className="text-sm font-medium truncate">
                          {spice.name}
                        </span>
                      </div>
                      <span
                        className={`w-4 h-4 flex items-center justify-center border shrink-0 ${
                          checked
                            ? "bg-lavender-600 border-lavender-600 text-parchment-light"
                            : "border-mud-400 bg-parchment-light"
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="dish-preset-select"
                className="block text-xs font-mono uppercase tracking-[0.18em] text-mud-700"
              >
                2 · Dish or Preparation
              </label>
              <select
                id="dish-preset-select"
                value={dishPreset}
                onChange={(e) => setDishPreset(e.target.value)}
                className="w-full bg-parchment border border-mud-300 focus:border-lavender-600 focus:outline-none px-3.5 py-2.5 text-sm text-mud-ink"
              >
                {DISH_PRESETS.map((preset) => (
                  <option key={preset} value={preset}>
                    {preset}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="flavour-profile-input"
                className="block text-xs font-mono uppercase tracking-[0.18em] text-mud-700"
              >
                3 · Flavour Profile (Optional)
              </label>
              <input
                id="flavour-profile-input"
                type="text"
                value={flavourProfile}
                onChange={(e) => setFlavourProfile(e.target.value)}
                placeholder="e.g. Floral and lightly smoky with gentle piperine warmth"
                className="w-full bg-parchment border border-mud-300 focus:border-lavender-600 focus:outline-none px-3.5 py-2.5 text-sm text-mud-ink placeholder:text-mud-600"
              />
            </div>

            <button
              type="button"
              disabled={selectedBlendIds.length === 0}
              onClick={handleComposeBlend}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-lavender-600 hover:bg-lavender-700 disabled:bg-mud-300 disabled:text-mud-600 text-parchment-light text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Compose Masala Formula
            </button>
          </div>

          {/* Right Column: Small-Batch Masala Studio */}
          <div className="lg:col-span-6 folio-frame p-7 sm:p-8 min-h-[450px] flex flex-col justify-between relative overflow-hidden">
            <KolamMedallion className="w-40 h-40 text-lavender-400/10 -top-8 -right-8 absolute pointer-events-none" />

            {blendFormula ? (
              <div className="space-y-5 relative z-10">
                <div className="border-b border-mud-200 pb-4">
                  <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-lavender-700">
                    Small-Batch Masala Studio
                  </p>
                  <h3 className="text-3xl font-semibold text-mud-ink mt-1">
                    {blendFormula.title}
                  </h3>
                  <p className="text-sm italic text-mud-700 mt-1">
                    {blendFormula.flavourNote}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-mono uppercase tracking-[0.16em] text-mud-600">
                    Measured Proportions
                  </p>
                  <ul className="divide-y divide-mud-200 border border-mud-200 bg-parchment-light">
                    {blendFormula.quantities.map(({ spice, qty }) => (
                      <li
                        key={spice.id}
                        className="px-3.5 py-2 flex items-center justify-between text-sm"
                      >
                        <span className="font-medium text-mud-ink">
                          {spice.name}{" "}
                          <span className="text-xs italic text-mud-600">
                            ({spice.hindiName})
                          </span>
                        </span>
                        <span className="font-mono text-xs text-lavender-700">{qty}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="parchment-well p-4 space-y-2">
                  <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-lavender-700">
                    Roasting &amp; Grinding Sequence
                  </p>
                  <ol className="space-y-1.5 text-xs text-mud-800 list-decimal pl-4 leading-relaxed">
                    {blendFormula.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <p className="text-[11px] text-mud-600 pt-2 border-t border-mud-200">
                    {blendFormula.storageNote}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-center space-y-4 relative z-10 py-10">
                <div className="w-12 h-12 border border-lavender-300 bg-lavender-50 flex items-center justify-center">
                  <ChefHat className="w-5 h-5 text-lavender-700" />
                </div>
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-lavender-700">
                  Small-Batch Masala Studio
                </p>
                <h3 className="text-3xl font-semibold text-mud-ink">
                  Compose a Custom Indian Masala
                </h3>
                <p className="text-sm text-mud-700 leading-relaxed max-w-md">
                  Select whole spices from your masala dabba on the left, pick a dish or
                  preparation, and generate roasting order and proportions balanced around
                  Ayurvedic rasa and aroma.
                </p>
                <div className="flex items-center gap-2 text-xs font-mono text-mud-600 pt-2">
                  <BookOpen className="w-3.5 h-3.5 text-lavender-700" />
                  Ready when you select one or more spices.
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
