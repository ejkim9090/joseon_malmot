interface HeaderProps {
  historyCount: number;
  onReset: () => void;
}

export function Header({ historyCount, onReset }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#DDD2BF] bg-[#F4EDE1]/92 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#translator"
          className="font-serif text-xl font-bold tracking-tight text-[#231E18] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9C2F24]"
        >
          말투서원
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="주요 메뉴"
          className="hidden items-center gap-7 text-sm font-medium text-[#5C5145] md:flex"
        >
          <a
            href="#translator"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#231E18] hover:underline underline-offset-4"
          >
            번역실
          </a>
          <a
            href="#results"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#231E18] hover:underline underline-offset-4"
          >
            삼색 결과
          </a>
          <a
            href="#history"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#231E18] hover:underline underline-offset-4 tabular-nums"
          >
            최근 기록{historyCount > 0 ? ` (${historyCount})` : ""}
          </a>
          <a
            href="#guide"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#231E18] hover:underline underline-offset-4"
          >
            말투 안내
          </a>
        </nav>

        {/* Zone 3: Single Primary Utility Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onReset}
            className="min-h-[40px] rounded-md border border-[#CBBDA6] bg-[#FBF8F1] px-4 py-2 text-xs font-medium text-[#3A3229] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#9C2F24]/50 hover:text-[#9C2F24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9C2F24] cursor-pointer"
          >
            새 문장 쓰기
          </button>
        </div>
      </div>
    </header>
  );
}
