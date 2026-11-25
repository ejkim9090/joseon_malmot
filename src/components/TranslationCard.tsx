import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { VoiceMeta, VoiceTranslation } from "../types/translation";
import { copyToClipboard } from "../utils/clipboard";

interface TranslationCardProps {
  meta: VoiceMeta;
  result: VoiceTranslation | null;
  isLoading: boolean;
}

export function TranslationCard({
  meta,
  result,
  isLoading,
}: TranslationCardProps) {
  const [copied, setCopied] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const handleCopy = async () => {
    if (!result?.translated) return;
    const ok = await copyToClipboard(result.translated);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <article className="hanji-card flex h-full flex-col rounded-xl border border-[#D9CEBC] p-5 transition-colors duration-150 hover:border-[#C4B59E] sm:p-6">
      {/* Top Row: Index + Title on Left, Copy Button strictly at Top-Right */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0">
          {/* Square archival ink-wash vignette with graceful fallback */}
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-[#E1D7C6] bg-[#FBF7F0]">
            {!imgFailed ? (
              <img
                src={meta.imageSrc}
                alt={meta.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className={`h-full w-full object-cover ${meta.imageScaleClass}`}
              />
            ) : (
              <div
                className={`flex h-full w-full items-center justify-center bg-[#F4EDE1] font-serif text-xl font-bold ${meta.accentTextClass}`}
                aria-hidden="true"
              >
                {meta.sealChar}
              </div>
            )}
          </div>

          <div className="min-w-0 pt-0.5">
            <div className="flex items-center gap-1.5 text-xs text-[#786B5C]">
              <span className={`font-semibold tabular-nums ${meta.accentTextClass}`}>
                {meta.indexLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{meta.subtitle}</span>
            </div>
            <h2 className="mt-1 font-serif text-lg font-bold leading-snug text-[#231E18]">
              {meta.title}
            </h2>
          </div>
        </div>

        {/* Top-right Copy Button ('복사하기') */}
        <button
          type="button"
          onClick={handleCopy}
          disabled={!result?.translated || isLoading}
          aria-label={`${meta.title} 번역 결과 복사하기`}
          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9C2F24] ${
            copied
              ? "border-[#2E5E4E]/45 bg-[#EAF2EE] text-[#224A3C]"
              : !result?.translated || isLoading
                ? "cursor-not-allowed border-[#E2D9C9] bg-[#F5EFE4] text-[#A89C8C]"
                : "cursor-pointer border-[#D4C7B2] bg-[#FFFDF9] text-[#453C32] hover:border-[#9C2F24]/50 hover:text-[#9C2F24]"
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>복사됨</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>복사하기</span>
            </>
          )}
        </button>
      </div>

      {/* Hairline Ink Divider */}
      <div className="my-4 h-px w-full bg-[#E5DCCB]" aria-hidden="true" />

      {/* Main Translation Body */}
      <div className="flex flex-1 flex-col justify-between gap-5">
        {isLoading ? (
          <div className="space-y-3 py-2" aria-live="polite" aria-busy="true">
            <div className="h-5 w-11/12 animate-pulse rounded bg-[#EAE1D2]" />
            <div className="h-5 w-4/5 animate-pulse rounded bg-[#EAE1D2]" />
            <div className="h-4 w-3/5 animate-pulse rounded bg-[#EFE7D9] pt-2" />
          </div>
        ) : result?.translated ? (
          <>
            <p className="font-serif text-[1.22rem] leading-[1.82] tracking-[-0.01em] text-[#1F1A15] break-keep">
              {result.translated}
            </p>

            {result.nuanceNote && (
              <div className="border-t border-dashed border-[#DFD5C3] pt-3 text-xs leading-relaxed text-[#6B5F51]">
                <span className="font-semibold text-[#4E4439]">말투 풀이</span>
                <span aria-hidden="true" className="mx-1.5 text-[#B4A692]">
                  /
                </span>
                <span>{result.nuanceNote}</span>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#857868]">예시 말투</p>
              <p className="mt-2 font-serif text-lg leading-[1.75] text-[#6B6052] break-keep">
                “{meta.sampleLine}”
              </p>
            </div>
            <p className="border-t border-dashed border-[#E5DCCB] pt-3 text-xs leading-relaxed text-[#7E7162]">
              {meta.description}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
