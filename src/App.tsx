import { useEffect, useRef, useState } from "react";
import { AlertCircle, Check, Copy, RefreshCw } from "lucide-react";
import { Header } from "./components/Header";
import { InputComposer } from "./components/InputComposer";
import { TranslationCard } from "./components/TranslationCard";
import { HistorySection } from "./components/HistorySection";
import { StyleGuideSection } from "./components/StyleGuideSection";
import {
  HANJI_TEXTURE_PATH,
  VOICE_METADATA,
  type HistoryEntry,
  type TranslationResponse,
} from "./types/translation";
import { copyToClipboard } from "./utils/clipboard";

const HISTORY_STORAGE_KEY = "maltuseowon_history_v1";
const MAX_HISTORY_ITEMS = 6;

function loadStoredHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

export default function App() {
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState<TranslationResponse | null>(null);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadStoredHistory());
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [history]);

  const runTranslation = async (textToTranslate: string, variation = false) => {
    const trimmed = textToTranslate.trim();
    if (!trimmed) {
      setErrorMessage("번역할 표준어 문장을 입력해 주세요.");
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setErrorMessage(null);
    setCopiedAll(false);

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed, variation }),
        signal: controller.signal,
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          typeof payload?.error === "string"
            ? payload.error
            : "번역 요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
        throw new Error(message);
      }

      const translatedData: TranslationResponse = {
        original: payload.original ?? trimmed,
        gyeongsang: payload.gyeongsang,
        joseonRoyal: payload.joseonRoyal,
        joseonTavern: payload.joseonTavern,
      };

      const newEntry: HistoryEntry = {
        ...translatedData,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: Date.now(),
      };

      setResult(translatedData);
      setActiveHistoryId(newEntry.id);
      setHistory((prev) => [newEntry, ...prev].slice(0, MAX_HISTORY_ITEMS));
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "번역 중 오류가 발생했습니다. 다시 시도해 주세요.",
      );
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
      }
    }
  };

  const handleSelectExample = (sentence: string) => {
    setInputText(sentence);
    void runTranslation(sentence, false);
  };

  const handleClearInput = () => {
    setInputText("");
    setErrorMessage(null);
    textareaRef.current?.focus();
  };

  const handleResetAll = () => {
    abortControllerRef.current?.abort();
    setInputText("");
    setResult(null);
    setActiveHistoryId(null);
    setErrorMessage(null);
    setIsLoading(false);
    textareaRef.current?.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCopyAll = async () => {
    if (!result) return;
    const formatted = [
      `[표준어] ${result.original}`,
      `1. 구수한 경상도 사투리: ${result.gyeongsang.translated}`,
      `2. 조선시대 왕·대감님 사극 톤: ${result.joseonRoyal.translated}`,
      `3. 조선시대 주막 백성 톤: ${result.joseonTavern.translated}`,
    ].join("\n\n");

    const ok = await copyToClipboard(formatted);
    if (ok) {
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  const handleSelectHistory = (entry: HistoryEntry) => {
    setInputText(entry.original);
    setResult({
      original: entry.original,
      gyeongsang: entry.gyeongsang,
      joseonRoyal: entry.joseonRoyal,
      joseonTavern: entry.joseonTavern,
    });
    setActiveHistoryId(entry.id);
    setErrorMessage(null);
    document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (activeHistoryId === id) {
      setActiveHistoryId(null);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    setActiveHistoryId(null);
  };

  return (
    <div className="hanji-surface relative min-h-screen overflow-x-clip text-[#231E18]">
      {/* Subtle zoomed center Hanji fiber texture veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.11] mix-blend-multiply bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${HANJI_TEXTURE_PATH})`,
          backgroundSize: "175% 175%",
        }}
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header historyCount={history.length} onReset={handleResetAll} />

        <main className="flex-1 px-4 pt-10 pb-20 sm:px-6 lg:px-8 lg:pt-12">
          {/* Editorial Masthead Hero */}
          <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
            <p className="text-xs font-medium tracking-[0.14em] text-[#7B6E5E]">
              한 문장, 세 가지 풍경
            </p>
            <h1 className="mt-2.5 font-serif text-3xl font-bold leading-tight tracking-tight text-[#1F1A15] sm:text-4xl lg:text-[2.6rem]">
              표준어에 사투리와 조선의 결을 입히다
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#5E5347] sm:text-base">
              일상 문장 하나를 적으면 구수한 경상도 사투리, 위엄 넘치는 조선시대 왕·대감님, 정겨운 주막 백성 말투로 한 번에 옮겨 드립니다.
            </p>
          </div>

          {/* Standard Korean Input Panel + 3 Example Sentence Buttons */}
          <InputComposer
            value={inputText}
            onChange={setInputText}
            onSubmit={() => void runTranslation(inputText, false)}
            onSelectExample={handleSelectExample}
            onClear={handleClearInput}
            isLoading={isLoading}
            activeOriginal={result?.original ?? null}
            textareaRef={textareaRef}
          />

          {/* Error Banner with explicit icon, text, and retry action */}
          {errorMessage && (
            <div
              role="alert"
              className="mx-auto mt-5 flex max-w-4xl flex-col items-start justify-between gap-3 rounded-lg border border-[#B84A3E]/40 bg-[#FAF0ED] px-4 py-3.5 text-sm text-[#7D2219] sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
              {inputText.trim() && (
                <button
                  type="button"
                  onClick={() => void runTranslation(inputText, false)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#9C2F24]/35 bg-[#FFFDF9] px-3 py-1 text-xs font-semibold text-[#8C271E] whitespace-nowrap shrink-0 hover:bg-[#F5E4DF] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>다시 시도</span>
                </button>
              )}
            </div>
          )}

          {/* 3-Column Simultaneous Translation Results Section */}
          <section
            id="results"
            aria-labelledby="results-heading"
            className="mx-auto mt-10 max-w-6xl sm:mt-12"
          >
            <div className="mb-5 flex flex-col gap-3 border-b border-[#DED3C0] pb-3.5 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <h2
                  id="results-heading"
                  className="font-serif text-xl font-bold text-[#231E18]"
                >
                  삼색 번역 결과
                </h2>
                {result ? (
                  <p className="mt-1 truncate text-xs text-[#6B5F51] sm:text-sm">
                    원문: <span className="font-medium text-[#3B332A]">“{result.original}”</span>
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-[#736759]">
                    문장을 입력하고 번역하기를 누르면 아래 세 장의 한지에 동시에 새겨집니다.
                  </p>
                )}
              </div>

              {result && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => void runTranslation(result.original, true)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D4C7B2] bg-[#FBF8F1] px-3.5 py-1.5 text-xs font-medium text-[#453C32] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#9C2F24]/50 hover:text-[#9C2F24] disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
                      aria-hidden="true"
                    />
                    <span>다른 표현으로 다시 번역</span>
                  </button>

                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={handleCopyAll}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 disabled:opacity-50 cursor-pointer ${
                      copiedAll
                        ? "border-[#2E5E4E]/45 bg-[#EAF2EE] text-[#224A3C]"
                        : "border-[#D4C7B2] bg-[#FBF8F1] text-[#453C32] hover:border-[#9C2F24]/50 hover:text-[#9C2F24]"
                    }`}
                  >
                    {copiedAll ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>전체 복사됨</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>세 가지 모두 복사</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
              {VOICE_METADATA.map((meta) => (
                <TranslationCard
                  key={meta.key}
                  meta={meta}
                  result={result ? result[meta.key] : null}
                  isLoading={isLoading}
                />
              ))}
            </div>
          </section>

          <HistorySection
            entries={history}
            activeId={activeHistoryId}
            onSelect={handleSelectHistory}
            onDelete={handleDeleteHistory}
            onClearAll={handleClearHistory}
          />

          <StyleGuideSection />
        </main>

        <footer className="border-t border-[#DED3C0] bg-[#EFE7D8]/70 py-6">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#736759] sm:flex-row sm:px-6 lg:px-8">
            <span className="font-serif font-bold text-[#3D352C]">말투서원</span>
            <span>경상도 사투리 · 조선 왕·대감님 · 주막 백성 삼색 말투 번역소</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
