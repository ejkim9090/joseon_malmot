import { Clock, Trash2 } from "lucide-react";
import type { HistoryEntry } from "../types/translation";

interface HistorySectionProps {
  entries: HistoryEntry[];
  activeId: string | null;
  onSelect: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

function formatKoreanTime(timestamp: number): string {
  const date = new Date(timestamp);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function HistorySection({
  entries,
  activeId,
  onSelect,
  onDelete,
  onClearAll,
}: HistorySectionProps) {
  return (
    <section
      id="history"
      aria-labelledby="history-heading"
      className="mx-auto mt-16 max-w-6xl border-t border-[#DED3C0] pt-10"
    >
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <div>
          <h2
            id="history-heading"
            className="font-serif text-xl font-bold text-[#231E18]"
          >
            최근 번역 기록
          </h2>
          <p className="mt-1 text-xs text-[#6E6254]">
            이 브라우저에 최근 6건까지 저장됩니다. 항목을 누르면 세 가지 결과를 다시 불러옵니다.
          </p>
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium text-[#7A6D5E] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#EAE1D2] hover:text-[#9C2F24] cursor-pointer"
          >
            기록 비우기
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D6C9B4] bg-[#F8F3E9]/70 px-6 py-8 text-center">
          <p className="font-serif text-sm text-[#6E6254]">
            아직 번역한 문장이 없습니다. 위 입력창에 문장을 적거나 예시 문장을 눌러 시작해 보세요.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry) => {
            const isActive = entry.id === activeId;
            return (
              <div
                key={entry.id}
                className={`group flex flex-col justify-between rounded-xl border p-4 transition-colors duration-150 ${
                  isActive
                    ? "border-[#9C2F24]/50 bg-[#FDF9F2]"
                    : "border-[#DDD2BF] bg-[#FBF8F1] hover:border-[#C2B39C]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(entry)}
                  className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9C2F24] cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#807363] tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{formatKoreanTime(entry.createdAt)}</span>
                    </span>
                    {isActive && (
                      <span className="font-medium text-[#9C2F24]">보고 있음</span>
                    )}
                  </div>
                  <p className="mt-2 line-clamp-1 font-serif text-base font-bold text-[#231E18]">
                    {entry.original}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#65594C]">
                    {entry.joseonRoyal.translated}
                  </p>
                </button>

                <div className="mt-3 flex items-center justify-between border-t border-[#EBE3D4] pt-2.5 text-xs">
                  <button
                    type="button"
                    onClick={() => onSelect(entry)}
                    className="font-medium text-[#544A3E] hover:text-[#9C2F24] cursor-pointer"
                  >
                    다시 보기
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(entry.id)}
                    aria-label={`"${entry.original}" 기록 삭제`}
                    className="inline-flex items-center gap-1 text-[#8D7F6E] hover:text-[#9C2F24] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>삭제</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
