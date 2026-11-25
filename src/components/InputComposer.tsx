import type { FormEvent, KeyboardEvent, RefObject } from "react";
import { ArrowRight, Eraser, Loader2 } from "lucide-react";
import { EXAMPLE_SENTENCES } from "../types/translation";

interface InputComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onSelectExample: (sentence: string) => void;
  onClear: () => void;
  isLoading: boolean;
  activeOriginal: string | null;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
}

const MAX_LENGTH = 200;

export function InputComposer({
  value,
  onChange,
  onSubmit,
  onSelectExample,
  onClear,
  isLoading,
  activeOriginal,
  textareaRef,
}: InputComposerProps) {
  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isLoading && value.trim()) {
      onSubmit();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (!isLoading && value.trim()) {
        onSubmit();
      }
    }
  };

  const charCount = value.length;
  const isSubmitDisabled = isLoading || value.trim().length === 0;

  return (
    <section
      id="translator"
      aria-labelledby="composer-heading"
      className="mx-auto max-w-4xl"
    >
      <div className="hanji-card rounded-xl border border-[#D9CEBC] p-5 sm:p-7">
        <form onSubmit={handleFormSubmit} noValidate>
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <label
              id="composer-heading"
              htmlFor="standard-korean-input"
              className="font-serif text-base font-bold text-[#231E18] sm:text-lg"
            >
              표준어 문장 입력
            </label>
            <div className="flex items-center gap-3 text-xs text-[#736759] tabular-nums">
              <span className="hidden sm:inline">Ctrl + Enter로 바로 번역</span>
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <span
                className={
                  charCount >= MAX_LENGTH ? "font-semibold text-[#9C2F24]" : ""
                }
              >
                {charCount} / {MAX_LENGTH}자
              </span>
            </div>
          </div>

          <div className="relative">
            <textarea
              ref={textareaRef}
              id="standard-korean-input"
              name="standardText"
              rows={3}
              maxLength={MAX_LENGTH}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="예: 오늘 점심 뭐 먹지? 변환하고 싶은 표준어 문장을 적어 주세요."
              className="w-full resize-none rounded-lg border border-[#D8CEBC] bg-[#FFFDF9] px-4 py-3.5 font-serif text-base leading-relaxed text-[#231E18] placeholder:font-sans placeholder:text-sm placeholder:text-[#9A8E7E] transition-colors duration-150 focus:border-[#9C2F24] focus:outline-none focus:ring-2 focus:ring-[#9C2F24]/15 sm:text-lg"
              aria-describedby="example-sentences-label"
            />
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-[#6E6254]">
              <span>경상도 사투리</span>
              <span aria-hidden="true">·</span>
              <span>조선 왕·대감님</span>
              <span aria-hidden="true">·</span>
              <span>조선 주막 백성</span>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              {value.length > 0 && (
                <button
                  type="button"
                  onClick={onClear}
                  disabled={isLoading}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D5C9B4] bg-transparent px-4 py-2 text-sm font-medium text-[#5C5145] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#EFE7D8] hover:text-[#231E18] disabled:opacity-50 cursor-pointer"
                >
                  <Eraser className="h-4 w-4" aria-hidden="true" />
                  <span>지우기</span>
                </button>
              )}

              <button
                type="submit"
                disabled={isSubmitDisabled}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#9C2F24] px-6 py-2.5 text-sm font-semibold text-[#FFFDF9] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#82241B] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#C6A79E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9C2F24] cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>세 말투로 옮기는 중...</span>
                  </>
                ) : (
                  <>
                    <span>번역하기</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Example Sentence Buttons directly below the input */}
        <div className="mt-5 border-t border-[#E6DEC9] pt-4">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
            <span
              id="example-sentences-label"
              className="text-xs font-medium text-[#6B5F51] whitespace-nowrap shrink-0"
            >
              예시 문장 바로 해보기
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {EXAMPLE_SENTENCES.map((sentence) => {
                const isSelected = activeOriginal === sentence;
                return (
                  <button
                    key={sentence}
                    type="button"
                    disabled={isLoading}
                    onClick={() => onSelectExample(sentence)}
                    className={`min-h-[38px] rounded-md border px-3.5 py-1.5 text-left text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9C2F24] disabled:opacity-50 cursor-pointer sm:text-sm ${
                      isSelected
                        ? "border-[#9C2F24]/55 bg-[#F5E8E3] text-[#7D2219]"
                        : "border-[#D8CEBC] bg-[#F6F0E4] text-[#3B332A] hover:border-[#B5A48B] hover:bg-[#EFE7D7]"
                    }`}
                  >
                    “{sentence}”
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
