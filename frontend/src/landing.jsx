import { useState } from "react";
import { ClassifierStudio } from "./components/ClassifierStudio";
import { DravyaAdvisor } from "./components/DravyaAdvisor";
import { KolamDivider } from "./components/KolamOrnament";

export default function Landing({ uploadTriggerCount = 0 }) {
  const [advisorMode, setAdvisorMode] = useState("chat");
  const [activeSpiceId, setActiveSpiceId] = useState(null);
  const [blendSpices, setBlendSpices] = useState([]);

  function scrollToGuide() {
    const el = document.getElementById("apothecary");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleConsultAI(spiceId) {
    setActiveSpiceId(spiceId);
    setAdvisorMode("chat");
    scrollToGuide();
  }

  function handleAddToBlend(spiceId) {
    setBlendSpices((prev) =>
      prev.includes(spiceId) ? prev : [spiceId, ...prev],
    );
    setAdvisorMode("blend");
    scrollToGuide();
  }

  return (
    <>
      <ClassifierStudio
        onConsultAI={handleConsultAI}
        onAddToBlend={handleAddToBlend}
        uploadTriggerCount={uploadTriggerCount}
      />

      <KolamDivider />

      <DravyaAdvisor
        initialMode={advisorMode}
        activeSpiceId={activeSpiceId}
        preselectedBlendIds={blendSpices}
        onClearActiveSpice={() => setActiveSpiceId(null)}
      />
    </>
  );
}
