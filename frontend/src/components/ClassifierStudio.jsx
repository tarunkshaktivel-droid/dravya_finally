import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Clock,
  FileImage,
  Loader2,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from "lucide-react";
import { getSpice } from "../data/spices";
import { classifySpiceWithBackend } from "../utils/apiClient";
import {
  clearStoredAssets,
  getStoredAssets,
  removeStoredAsset,
  saveAssetCapture,
  saveLastIdentification,
} from "../utils/assetsStore";
import {
  fileToCompressedDataUrl,
  preprocessSpiceImage,
} from "../utils/imageAnalyzer";
import {
  isVoiceSupported,
  speakSpiceIdentification,
  stopSpiceVoice,
} from "../utils/spiceVoice";
import { KolamCorner, KolamMedallion } from "./KolamOrnament";

const VOICE_MUTE_STORAGE_KEY = "dravya_ai_voice_muted_v1";

export function ClassifierStudio({
  onConsultAI,
  onAddToBlend,
  uploadTriggerCount = 0,
}) {
  const fileInputRef = useRef(null);
  const mobileCameraRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const [selectedAsset, setSelectedAsset] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [result, setResult] = useState(null);
  const [savedAssets, setSavedAssets] = useState(() => getStoredAssets());

  const [identifying, setIdentifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(() => {
    try {
      return localStorage.getItem(VOICE_MUTE_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  const voiceAvailable = isVoiceSupported();

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(VOICE_MUTE_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      if (next) {
        stopSpiceVoice();
        setIsSpeaking(false);
      }
      return next;
    });
  }, []);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCameraStream();
      stopSpiceVoice();
    };
  }, [stopCameraStream]);

  useEffect(() => {
    if (uploadTriggerCount > 0) {
      fileInputRef.current?.click();
    }
  }, [uploadTriggerCount]);

  async function startLiveCamera() {
    setCameraError("");
    setErrorMessage("");
    stopCameraStream();

    // Mobile browsers over plain http://<LAN-IP> disable getUserMedia; open native rear camera input instead
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      mobileCameraRef.current?.click();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 960 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);

      requestAnimationFrame(async () => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          try {
            await videoRef.current.play();
          } catch {
            // Plays inline
          }
        }
      });
    } catch {
      mobileCameraRef.current?.click();
    }
  }

  async function ingestImage({ dataUrl, name, source, width, height }) {
    setErrorMessage("");
    setResult(null);
    try {
      const processed = await preprocessSpiceImage(dataUrl);
      const { entry, all } = saveAssetCapture({
        name,
        dataUrl,
        source,
        width: width || processed.sourceWidth,
        height: height || processed.sourceHeight,
      });
      setSavedAssets(all);
      setSelectedAsset(entry);
      setAnalysis(processed);
    } catch (error) {
      setErrorMessage(error.message || "Could not process that image.");
    }
  }

  async function handleFileSelection(file, source = "upload") {
    if (!file) return;
    const isImageMime = file.type && file.type.startsWith("image/");
    const isImageExt = /\.(jpe?g|png|webp|avif|bmp|gif)$/i.test(file.name || "");
    if (!isImageMime && !isImageExt) {
      setErrorMessage(
        "Please select a valid image file (JPG, PNG, WebP, or AVIF).",
      );
      return;
    }
    try {
      const compressed = await fileToCompressedDataUrl(file);
      await ingestImage({
        dataUrl: compressed.dataUrl,
        name: file.name,
        source,
        width: compressed.width,
        height: compressed.height,
      });
    } catch (error) {
      setErrorMessage(error.message || "Unable to read the selected file.");
    }
  }

  async function captureLivePhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) {
      setCameraError("Wait for the camera preview to load, then capture.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);

    await ingestImage({
      dataUrl,
      name: `live-spice-${stamp}.jpg`,
      source: "camera",
      width: canvas.width,
      height: canvas.height,
    });

    stopCameraStream();
  }

  async function selectExistingAsset(asset) {
    stopCameraStream();
    setSelectedAsset(asset);
    setErrorMessage("");
    setResult(null);
    try {
      const processed = await preprocessSpiceImage(asset.dataUrl);
      setAnalysis(processed);
    } catch {
      setErrorMessage("Could not load that specimen image.");
    }
  }

  function handleClear() {
    stopCameraStream();
    stopSpiceVoice();
    setIsSpeaking(false);
    setSelectedAsset(null);
    setAnalysis(null);
    setResult(null);
    setErrorMessage("");
    setCameraError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleIdentify() {
    if (!selectedAsset || !analysis) {
      setErrorMessage(
        "Upload or capture a spice photo before running identification.",
      );
      return;
    }
    setIdentifying(true);
    setErrorMessage("");

    try {
      const backendResult = await classifySpiceWithBackend({
        dataUrl: selectedAsset.dataUrl,
        filename: selectedAsset.name,
        source: selectedAsset.source,
      });

      if (
        !backendResult.found ||
        backendResult.model_mode !== "mobilenetv2_trained"
      ) {
        setResult(null);
        setErrorMessage(
          backendResult.message || "Please scan or upload a valid spice.",
        );
        if (!isMuted && voiceAvailable) {
          speakSpiceIdentification(
            { displayName: "", isRecognized: false },
            setIsSpeaking,
          );
        }
        return;
      }

      const payload = {
        asset: selectedAsset,
        analysis: {
          ...analysis,
          spiceId: backendResult.id,
          confidence: backendResult.confidence,
          scores: backendResult.scores || [],
          submissionId: backendResult.submission_id,
          backendData: backendResult,
        },
        identifiedAt: new Date().toISOString(),
      };

      saveLastIdentification(payload);
      setResult(payload);
      stopCameraStream();

      if (!isMuted && voiceAvailable) {
        speakSpiceIdentification(
          {
            displayName: backendResult.name,
            origin: backendResult.origin,
            alsoKnownAs: backendResult.also_known_as,
            isRecognized: true,
          },
          setIsSpeaking,
        );
      }
    } catch (error) {
      setResult(null);
      setErrorMessage(error.message || "Please scan or upload a valid spice.");
    } finally {
      setIdentifying(false);
    }
  }

  const backendData = result?.analysis?.backendData;
  const matchedCatalog = backendData?.id ? getSpice(backendData.id) : null;

  return (
    <section
      id="classifier"
      aria-labelledby="classifier-heading"
      className="scroll-mt-24 space-y-8"
    >
      {/* Header Row with Voice Assistant Toggle */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-mud-300 pb-5">
        <div>
          <p className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.22em] text-lavender-700">
            Botanical Vision Folio · Dravya AI
          </p>
          <h2
            id="classifier-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-mud-ink mt-1.5"
          >
            Identify Your Spice
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          {voiceAvailable && (
            <button
              type="button"
              onClick={handleToggleMute}
              aria-pressed={isMuted}
              className={`inline-flex items-center gap-2 px-4 py-2 border text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isMuted
                  ? "bg-parchment border-mud-300 text-mud-600 hover:border-mud-500"
                  : "bg-lavender-50 border-lavender-400 text-lavender-700 hover:bg-lavender-100"
              }`}
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  Voice Muted
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  {isSpeaking ? "Speaking..." : "Voice Assistant On"}
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Examination Desk */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 lg:gap-8 items-start">
        {/* Left Plate: Heirloom Specimen Glass Slide */}
        <div className="lg:col-span-5 folio-frame p-4 sm:p-7 space-y-4 sm:space-y-5 relative">
          <div className="flex items-center justify-between border-b border-mud-200 pb-3.5">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-mud-600">
                Plate I · Specimen Mount
              </p>
              <h3 className="text-2xl font-semibold text-mud-ink mt-0.5">
                Place Spice Photo
              </h3>
            </div>
            {(selectedAsset || cameraOpen) && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 text-xs font-mono text-mud-700 hover:text-lavender-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileSelection(file, "upload");
            }}
          />

          <input
            ref={mobileCameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileSelection(file, "camera");
            }}
          />

          {cameraOpen ? (
            <div className="relative bg-mud-950 border border-mud-400 overflow-hidden">
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-72 object-cover"
              />
              <div className="p-3 bg-parchment border-t border-mud-300 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={stopCameraStream}
                  className="px-3.5 py-2 border border-mud-400 text-xs font-mono text-mud-900 hover:bg-parchment-deep cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={captureLivePhoto}
                  className="px-4 py-2 bg-lavender-600 hover:bg-lavender-700 text-parchment-light text-xs font-mono uppercase tracking-wider cursor-pointer"
                >
                  Capture Specimen
                </button>
              </div>
            </div>
          ) : selectedAsset ? (
            <div className="space-y-2.5">
              <div className="kolam-mud-surface border border-mud-700 p-3 relative">
                <div className="overflow-hidden aspect-square max-h-80 w-full flex items-center justify-center bg-mud-950 border border-mud-600/60">
                  <img
                    src={selectedAsset.dataUrl}
                    alt="Uploaded spice photo ready for classification"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-mono text-mud-600 px-0.5">
                <span className="truncate max-w-[210px]">
                  {selectedAsset.name || "spice_specimen"}
                </span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-lavender-700 hover:underline cursor-pointer whitespace-nowrap"
                >
                  Replace photo
                </button>
              </div>
            </div>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleFileSelection(file);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`relative border border-dashed transition-all p-6 sm:p-8 text-center cursor-pointer flex flex-col items-center justify-center min-h-[220px] sm:min-h-[296px] ${
                dragOver
                  ? "border-lavender-600 bg-lavender-50"
                  : "border-mud-400 bg-parchment/80 hover:border-lavender-500 hover:bg-lavender-50/45"
              }`}
            >
              <KolamCorner className="w-8 h-8 text-mud-400/55 absolute top-2.5 left-2.5 pointer-events-none" />
              <KolamCorner className="w-8 h-8 text-mud-400/55 absolute top-2.5 right-2.5 rotate-90 pointer-events-none" />
              <KolamCorner className="w-8 h-8 text-mud-400/55 absolute bottom-2.5 left-2.5 -rotate-90 pointer-events-none" />
              <KolamCorner className="w-8 h-8 text-mud-400/55 absolute bottom-2.5 right-2.5 rotate-180 pointer-events-none" />

              <div className="w-14 h-14 border border-lavender-300 bg-lavender-50 flex items-center justify-center mb-4">
                <Upload className="w-5 h-5 text-lavender-700" />
              </div>
              <p className="font-display text-2xl font-semibold text-mud-ink">
                Drop a spice photograph here
              </p>
              <p className="text-sm text-mud-700 mt-1.5 max-w-xs leading-relaxed">
                Whole pods, dried leaves, rhizomes, peppercorns, or ground spice
                in JPG, PNG, or WebP.
              </p>
              <span className="mt-5 inline-flex items-center gap-2 px-4 py-2 border border-mud-400 bg-parchment-light text-xs font-mono uppercase tracking-wider text-mud-900">
                <FileImage className="w-3.5 h-3.5 text-lavender-700" />
                Browse Photo
              </span>
            </div>
          )}

          {/* Action Controls */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={!selectedAsset || identifying}
              onClick={handleIdentify}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 bg-lavender-600 hover:bg-lavender-700 disabled:bg-mud-300 disabled:text-mud-600 text-parchment-light text-sm font-medium tracking-wide transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shadow-sm"
            >
              {identifying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Examining Specimen...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Identify Spice
                </>
              )}
            </button>

            <button
              type="button"
              onClick={startLiveCamera}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 border border-mud-300 hover:border-lavender-500 hover:bg-lavender-50/60 text-xs font-mono uppercase tracking-wider text-mud-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5 text-lavender-700" />
              Capture With Camera
            </button>
          </div>

          {(errorMessage || cameraError) && (
            <div
              role="alert"
              className="p-3.5 bg-parchment-deep border border-mud-700 text-sm text-mud-ink flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-mud-900 shrink-0 mt-0.5" />
              <span>{errorMessage || cameraError}</span>
            </div>
          )}
        </div>

        {/* Right Plate: Classification Folio */}
        <div className="lg:col-span-7 folio-frame p-5 sm:p-9 min-h-[340px] lg:min-h-[486px] flex flex-col justify-between relative overflow-hidden">
          <KolamMedallion className="w-44 h-44 text-lavender-400/10 -top-10 -right-10 absolute pointer-events-none" />

          {identifying ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-16 space-y-4 relative z-10">
              <div className="w-16 h-16 border border-lavender-300 bg-lavender-50 flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-lavender-600 animate-spin" />
              </div>
              <div>
                <p className="font-display text-3xl font-semibold text-mud-ink">
                  Examining Botanical Traits
                </p>
                <p className="text-sm italic text-mud-700 mt-1.5 max-w-md">
                  Evaluating texture, colour, venation, and botanical morphology
                  of your spice specimen.
                </p>
              </div>
            </div>
          ) : backendData ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="space-y-6 relative z-10"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-mud-200 pb-5">
                <div className="flex items-start gap-4">
                  {matchedCatalog?.imageUrl && (
                    <div className="hidden sm:block p-1 bg-mud-900 border border-mud-400 shrink-0">
                      <img
                        src={matchedCatalog.imageUrl}
                        alt={backendData.name}
                        className="w-18 h-18 object-cover"
                      />
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-mono uppercase tracking-[0.18em] text-lavender-700">
                      {backendData.botanical} · Record #{backendData.submission_id}
                    </p>
                    <h3 className="text-4xl sm:text-5xl font-semibold text-mud-ink mt-1 leading-none">
                      {backendData.name}
                    </h3>
                    {matchedCatalog && (
                      <p className="text-xs font-mono text-mud-600 mt-2">
                        {matchedCatalog.sanskritName} · {matchedCatalog.hindiName} ·{" "}
                        {matchedCatalog.tamilName}
                      </p>
                    )}
                  </div>
                </div>

                <div className="sm:text-right shrink-0 bg-lavender-50 border border-lavender-300 px-4 py-2.5">
                  <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-lavender-700">
                    Confidence
                  </p>
                  <p className="text-3xl font-mono font-medium text-mud-ink tabular-nums">
                    {(Number(backendData.confidence) * 100).toFixed(1)}%
                  </p>
                </div>
              </div>

              <dl className="divide-y divide-mud-200 border-b border-mud-200">
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  <dt className="text-xs font-mono uppercase tracking-wider text-mud-600">
                    Origin
                  </dt>
                  <dd className="sm:col-span-2 text-sm text-mud-ink font-medium">
                    {backendData.origin}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  <dt className="text-xs font-mono uppercase tracking-wider text-mud-600">
                    Importance
                  </dt>
                  <dd className="sm:col-span-2 text-sm text-mud-800">
                    {backendData.importance}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  <dt className="text-xs font-mono uppercase tracking-wider text-mud-600">
                    Culinary Uses
                  </dt>
                  <dd className="sm:col-span-2 text-sm text-mud-800">
                    {Array.isArray(backendData.uses)
                      ? backendData.uses.join(" · ")
                      : ""}
                  </dd>
                </div>
              </dl>

              <div className="parchment-well p-5 space-y-3">
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-lavender-700">
                  Dravya AI Botanical Note
                </p>
                <p className="text-sm text-mud-ink leading-relaxed vintage-dropcap">
                  {matchedCatalog
                    ? `${matchedCatalog.aromaNotes}. Ayurvedic Rasa: ${matchedCatalog.ayurvedicRasa}. Stored in PostgreSQL record #${backendData.submission_id} and verified with cosine similarity ${
                        backendData.cosine_similarity != null
                          ? Number(backendData.cosine_similarity).toFixed(3)
                          : "N/A"
                      }.`
                    : backendData.importance}
                </p>
                {Array.isArray(backendData.characteristics) &&
                  backendData.characteristics.length > 0 && (
                    <ul className="pt-2.5 border-t border-mud-200 grid grid-cols-1 sm:grid-cols-2 gap-2 clear-both">
                      {backendData.characteristics.map((cue) => (
                        <li
                          key={cue}
                          className="text-xs text-mud-800 flex items-start gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-lavender-600 shrink-0 mt-0.5" />
                          <span>{cue}</span>
                        </li>
                      ))}
                    </ul>
                  )}
              </div>

              {Array.isArray(backendData.scores) && backendData.scores.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-mono uppercase tracking-[0.16em] text-mud-600">
                    Spice Probability Distribution
                  </p>
                  <div className="space-y-2">
                    {backendData.scores.map((item) => {
                      const pct = Number(item.confidence) * 100;
                      const isTop = item.id === backendData.id;
                      return (
                        <div
                          key={item.id}
                          className="grid grid-cols-12 items-center gap-3"
                        >
                          <span
                            className={`col-span-4 sm:col-span-3 text-xs truncate ${
                              isTop
                                ? "font-semibold text-mud-ink"
                                : "text-mud-700"
                            }`}
                          >
                            {item.name || item.id}
                          </span>
                          <div className="col-span-6 sm:col-span-7 h-2 bg-parchment-deep overflow-hidden">
                            <div
                              className={
                                isTop ? "h-full bg-lavender-600" : "h-full bg-mud-400"
                              }
                              style={{ width: `${Math.max(pct, 0.8)}%` }}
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
              )}

              <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-2 border-t border-mud-200">
                {onConsultAI && (
                  <button
                    type="button"
                    onClick={() => onConsultAI(backendData.id)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-mud-900 hover:bg-mud-800 text-parchment-light text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-lavender-300" />
                    Ask AI About {backendData.name}
                  </button>
                )}
                {onAddToBlend && (
                  <button
                    type="button"
                    onClick={() => onAddToBlend(backendData.id)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 border border-mud-400 hover:border-lavender-600 hover:bg-lavender-50 text-mud-900 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Compose Masala Blend
                  </button>
                )}
                {voiceAvailable && (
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-lavender-300 bg-lavender-50 hover:bg-lavender-100 text-lavender-700 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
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
                )}
                <Link
                  to="/response"
                  state={result}
                  className="text-xs font-mono uppercase tracking-wider text-lavender-700 hover:underline ml-auto"
                >
                  Open Full Report
                </Link>
              </div>
            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col justify-between space-y-8 relative z-10">
              <div className="space-y-3.5">
                <div className="inline-flex items-center gap-2 text-lavender-700">
                  <KolamMedallion className="w-5 h-5 shrink-0" />
                  <p className="text-xs font-mono uppercase tracking-[0.22em]">
                    Plate II · Botanical Ledger
                  </p>
                </div>
                <h3 className="text-3xl sm:text-4xl font-semibold text-mud-ink leading-tight">
                  Ready for Spice Identification
                </h3>
                <p className="text-sm text-mud-700 leading-relaxed max-w-xl">
                  Place a clear photograph of your spice on the left plate and
                  click{" "}
                  <span className="font-medium text-mud-ink">
                    Identify Spice
                  </span>
                  . Dravya AI examines texture, colour, and botanical morphology
                  to identify your spice and provide its geographical origin,
                  culinary uses, and AI notes.
                </p>
              </div>

              <div className="border-t border-mud-200 pt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="parchment-well p-4">
                  <p className="text-[11px] font-mono text-lavender-700 tracking-widest">
                    I
                  </p>
                  <p className="font-display text-xl font-semibold text-mud-ink mt-1">
                    Mount Photo
                  </p>
                  <p className="text-xs text-mud-700 mt-1.5 leading-relaxed">
                    Upload or capture a close-up of whole or ground spice.
                  </p>
                </div>
                <div className="parchment-well p-4">
                  <p className="text-[11px] font-mono text-lavender-700 tracking-widest">
                    II
                  </p>
                  <p className="font-display text-xl font-semibold text-mud-ink mt-1">
                    Inspect Traits
                  </p>
                  <p className="text-xs text-mud-700 mt-1.5 leading-relaxed">
                    Receive confidence scores, origin, and botanical cues.
                  </p>
                </div>
                <div className="parchment-well p-4">
                  <p className="text-[11px] font-mono text-lavender-700 tracking-widest">
                    III
                  </p>
                  <p className="font-display text-xl font-semibold text-mud-ink mt-1">
                    Consult AI
                  </p>
                  <p className="text-xs text-mud-700 mt-1.5 leading-relaxed">
                    Discover pairings, roasting order, and masala formulas.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Compact Recent Scans Ledger */}
      {savedAssets.length > 0 && (
        <div className="folio-frame p-6">
          <div className="flex items-center justify-between border-b border-mud-200 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-lavender-700" />
              <h3 className="text-xl font-semibold text-mud-ink">
                Recent Specimens ({savedAssets.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSavedAssets(clearStoredAssets())}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-mud-600 hover:text-mud-900 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {savedAssets.map((asset) => {
              const isActive = selectedAsset?.id === asset.id;
              return (
                <div
                  key={asset.id}
                  className={`flex items-center gap-3 p-2.5 border transition-colors ${
                    isActive
                      ? "bg-lavender-50 border-lavender-500"
                      : "bg-parchment border-mud-200 hover:border-lavender-500"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => selectExistingAsset(asset)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <img
                      src={asset.dataUrl}
                      alt={asset.name}
                      className="w-13 h-13 object-cover border border-mud-300 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-lg font-semibold text-mud-ink truncate">
                        {asset.name}
                      </p>
                      <p className="text-xs font-mono text-lavender-700 tabular-nums">
                        {asset.source === "camera" ? "Camera" : "Upload"} ·{" "}
                        {asset.width}x{asset.height}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSavedAssets(removeStoredAsset(asset.id))}
                    className="text-[11px] font-mono text-mud-600 hover:text-mud-900 cursor-pointer shrink-0"
                  >
                    Remove
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
