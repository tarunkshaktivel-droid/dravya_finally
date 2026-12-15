import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { KolamMedallion } from "./components/KolamOrnament";
import { getSpice } from "./data/spices";
import {
  getLastIdentification,
  saveImageToAssetsFolder,
} from "./utils/assetsStore";
import {
  isVoiceSupported,
  speakSpiceIdentification,
  stopSpiceVoice,
} from "./utils/spiceVoice";

export default function Responce() {
  const location = useLocation();
  const payload = location.state || getLastIdentification();
  const [exportMessage, setExportMessage] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);

  const voiceAvailable = isVoiceSupported();

  useEffect(() => {
    return () => {
      stopSpiceVoice();
    };
  }, []);

  const backendData = payload?.analysis?.backendData;
  const isVerifiedAiResult =
    Boolean(payload?.asset) &&
    Boolean(backendData?.found) &&
    backendData?.model_mode === "mobilenetv2_trained";

  if (!isVerifiedAiResult) {
    return (
      <section className="max-w-4xl w-full mx-auto py-8">
        <div className="folio-frame p-8 sm:p-10 space-y-5 relative overflow-hidden">
          <KolamMedallion className="w-36 h-36 text-lavender-400/10 -top-8 -right-8 absolute pointer-events-none" />
          <p className="text-xs font-mono uppercase tracking-[0.22em] text-lavender-700">
            Botanical Ledger · Dravya AI
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold text-mud-ink">
            No Verified AI Result Yet
          </h2>
          <p className="text-sm text-mud-700 leading-relaxed max-w-xl">
            Please upload or capture a spice image on the Identify Spice studio
            to receive a verified prediction from our trained MobileNetV2 model.
          </p>
          <Link
            to="/#classifier"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-lavender-600 hover:bg-lavender-700 text-parchment-light text-xs font-mono uppercase tracking-wider transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Go to Identify Spice
          </Link>
        </div>
      </section>
    );
  }

  const { asset, analysis } = payload;
  const catalogMatch = getSpice(backendData.id);
  const confidencePct = (Number(backendData.confidence) * 100).toFixed(1);
  const cosineText =
    backendData.cosine_similarity != null
      ? Number(backendData.cosine_similarity).toFixed(3)
      : "N/A";

  async function handleSaveAsset() {
    if (!asset?.dataUrl) return;
    try {
      const outcome = await saveImageToAssetsFolder(asset.dataUrl, asset.name);
      if (outcome.method === "directory") {
        setExportMessage(`Saved "${outcome.filename}" to your selected folder.`);
      } else if (outcome.method === "download") {
        setExportMessage(`Downloaded "${outcome.filename}".`);
      }
    } catch {
      setExportMessage("Could not save the image file.");
    }
  }

  return (
    <section className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-mud-300 pb-5">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.22em] text-lavender-700">
            Trained MobileNetV2 Output · Record #{backendData.submission_id}
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-mud-ink mt-1.5">
            Identification Report
          </h2>
        </div>
        <Link
          to="/#classifier"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-lavender-700 hover:underline self-start md:self-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Classifier Studio
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 lg:gap-8 items-start">
        <aside className="lg:col-span-5 folio-frame p-4 sm:p-7 space-y-5">
          <div className="border-b border-mud-200 pb-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-mud-600">
              Plate I · Examined Specimen
            </p>
            <h3 className="text-2xl font-semibold text-mud-ink mt-0.5">
              {asset.name}
            </h3>
          </div>

          <div className="kolam-mud-surface border border-mud-700 p-3">
            <div className="overflow-hidden aspect-square max-h-72 w-full flex items-center justify-center bg-mud-950 border border-mud-600/60">
              <img
                src={asset.dataUrl}
                alt={backendData.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="parchment-well p-4 space-y-2 text-xs">
            <div className="flex justify-between gap-2 border-b border-mud-200 pb-1.5">
              <span className="font-mono uppercase text-mud-600">Source</span>
              <span className="font-medium text-mud-ink">
                {asset.source === "camera" ? "Live Camera" : "Upload"}
              </span>
            </div>
            <div className="flex justify-between gap-2 border-b border-mud-200 pb-1.5">
              <span className="font-mono uppercase text-mud-600">Resolution</span>
              <span className="font-mono text-mud-ink tabular-nums">
                {backendData.source_width ?? analysis.sourceWidth} x{" "}
                {backendData.source_height ?? analysis.sourceHeight}
              </span>
            </div>
            <div className="flex justify-between gap-2 border-b border-mud-200 pb-1.5">
              <span className="font-mono uppercase text-mud-600">Tensor Input</span>
              <span className="font-mono text-mud-ink tabular-nums">
                {backendData.input_size ?? analysis.inputSize} x{" "}
                {backendData.input_size ?? analysis.inputSize} RGB
              </span>
            </div>
            <div className="flex justify-between gap-2 border-b border-mud-200 pb-1.5">
              <span className="font-mono uppercase text-mud-600">PostgreSQL ID</span>
              <span className="font-mono text-mud-ink tabular-nums">
                #{backendData.submission_id}
              </span>
            </div>
            <div className="flex justify-between gap-2 border-b border-mud-200 pb-1.5">
              <span className="font-mono uppercase text-mud-600">AI Model</span>
              <span className="font-mono text-mud-ink">
                {backendData.model_file || "dravya_mobilenetv2.pt"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="font-mono uppercase text-mud-600">Cosine Match</span>
              <span className="font-mono text-mud-ink tabular-nums">{cosineText}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleSaveAsset}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-mud-400 bg-parchment hover:border-lavender-600 hover:bg-lavender-50 text-xs font-mono uppercase tracking-wider text-mud-900 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-lavender-700" />
              Save to assets/
            </button>
            <Link
              to="/#classifier"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-lavender-600 hover:bg-lavender-700 text-parchment-light text-xs font-mono uppercase tracking-wider transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Identify Another
            </Link>
          </div>

          {exportMessage ? (
            <p className="text-xs font-mono text-lavender-700">{exportMessage}</p>
          ) : null}
        </aside>

        <article className="lg:col-span-7 folio-frame p-5 sm:p-9 space-y-6 relative overflow-hidden">
          <KolamMedallion className="w-44 h-44 text-lavender-400/10 -top-10 -right-10 absolute pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-mud-200 pb-5 relative z-10">
            <div className="flex items-start gap-4">
              {catalogMatch?.imageUrl && (
                <div className="hidden sm:block p-1 bg-mud-900 border border-mud-400 shrink-0">
                  <img
                    src={catalogMatch.imageUrl}
                    alt={backendData.name}
                    className="w-18 h-18 object-cover"
                  />
                </div>
              )}
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.18em] text-lavender-700">
                  {backendData.botanical} · {backendData.region}
                </p>
                <h3 className="text-4xl sm:text-5xl font-semibold text-mud-ink mt-1 leading-none">
                  {backendData.name}
                </h3>
                <p className="text-xs font-mono text-mud-600 mt-2">
                  {catalogMatch
                    ? `${catalogMatch.sanskritName} · ${catalogMatch.hindiName} · ${catalogMatch.tamilName}`
                    : `Also known as ${backendData.also_known_as}`}
                </p>
              </div>
            </div>

            <div className="sm:text-right shrink-0 bg-lavender-50 border border-lavender-300 px-4 py-2.5">
              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-lavender-700">
                Confidence
              </p>
              <p className="text-3xl font-mono font-medium text-mud-ink tabular-nums">
                {confidencePct}%
              </p>
            </div>
          </div>

          <dl className="divide-y divide-mud-200 border-b border-mud-200 relative z-10">
            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              <dt className="text-xs font-mono uppercase tracking-wider text-mud-600">
                Origin
              </dt>
              <dd className="sm:col-span-2 text-sm text-mud-ink font-medium leading-relaxed">
                {backendData.origin}
              </dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              <dt className="text-xs font-mono uppercase tracking-wider text-mud-600">
                Also Known As
              </dt>
              <dd className="sm:col-span-2 text-sm text-mud-800">
                {backendData.also_known_as}
              </dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              <dt className="text-xs font-mono uppercase tracking-wider text-mud-600">
                Importance
              </dt>
              <dd className="sm:col-span-2 text-sm text-mud-800 leading-relaxed">
                {backendData.importance}
              </dd>
            </div>
          </dl>

          <div className="parchment-well p-5 space-y-4 relative z-10">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-lavender-700">
              Botanical Characteristics &amp; Uses
            </p>
            {Array.isArray(backendData.characteristics) &&
            backendData.characteristics.length > 0 ? (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {backendData.characteristics.map((item) => (
                  <li
                    key={item}
                    className="text-xs text-mud-800 flex items-start gap-1.5 leading-relaxed"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-lavender-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {Array.isArray(backendData.uses) && backendData.uses.length > 0 ? (
              <div className="pt-3 border-t border-mud-200 space-y-1.5">
                <p className="text-[11px] font-mono uppercase tracking-wider text-mud-600">
                  Culinary Uses
                </p>
                <p className="text-xs text-mud-800 leading-relaxed">
                  {backendData.uses.join(" · ")}
                </p>
              </div>
            ) : null}
          </div>

          {Array.isArray(backendData.scores) && backendData.scores.length > 0 ? (
            <div className="space-y-2.5 relative z-10">
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-mud-600">
                AI Class Probability Distribution
              </p>
              <div className="space-y-2">
                {backendData.scores.map((entry) => {
                  const pct = Number(entry.confidence) * 100;
                  const isTop = entry.id === backendData.id;
                  return (
                    <div
                      key={entry.id}
                      className="grid grid-cols-12 items-center gap-3"
                    >
                      <span
                        className={`col-span-4 sm:col-span-3 text-xs truncate ${
                          isTop ? "font-semibold text-mud-ink" : "text-mud-700"
                        }`}
                      >
                        {entry.name || entry.id}
                      </span>
                      <div className="col-span-6 sm:col-span-7 h-2 bg-parchment-deep overflow-hidden">
                        <div
                          className={
                            isTop ? "h-full bg-lavender-600" : "h-full bg-mud-400"
                          }
                          style={{ width: `${Math.max(pct, 1)}%` }}
                        />
                      </div>
                      <span className="col-span-2 text-right font-mono text-xs tabular-nums text-mud-800">
                        {pct.toFixed(1)}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {voiceAvailable && (
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-mud-200 relative z-10">
              <button
                type="button"
                onClick={() => {
                  if (isSpeaking) {
                    stopSpiceVoice();
                    setIsSpeaking(false);
                  } else {
                    speakSpiceIdentification(
                      {
                        displayName: backendData.name,
                        origin: backendData.origin,
                        alsoKnownAs: backendData.also_known_as,
                        isRecognized: true,
                      },
                      setIsSpeaking,
                    );
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-lavender-300 bg-lavender-50 hover:bg-lavender-100 text-lavender-700 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    Stop Voice
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    Hear Name &amp; Origin
                  </>
                )}
              </button>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
