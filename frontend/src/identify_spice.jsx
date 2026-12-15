import { useNavigate } from "react-router-dom";
import { ClassifierStudio } from "./components/ClassifierStudio";

export default function IdentifySpice({ uploadTriggerCount = 0 }) {
  const navigate = useNavigate();

  return (
    <ClassifierStudio
      onConsultAI={() => navigate("/#apothecary")}
      onAddToBlend={() => navigate("/#apothecary")}
      uploadTriggerCount={uploadTriggerCount}
    />
  );
}
