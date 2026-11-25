export type VoiceKey = "gyeongsang" | "joseonRoyal" | "joseonTavern";

export interface VoiceTranslation {
  translated: string;
  nuanceNote: string;
}

export interface TranslationResponse {
  original: string;
  gyeongsang: VoiceTranslation;
  joseonRoyal: VoiceTranslation;
  joseonTavern: VoiceTranslation;
}

export interface HistoryEntry extends TranslationResponse {
  id: string;
  createdAt: number;
}

export interface VoiceMeta {
  key: VoiceKey;
  indexLabel: string;
  title: string;
  subtitle: string;
  sealChar: string;
  sampleLine: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  imageScaleClass: string;
  accentTextClass: string;
  sealBgClass: string;
}

export const HANJI_TEXTURE_PATH =
  "/src/assets/images/hanji_paper_texture_1795587098285.jpg";

export const EXAMPLE_SENTENCES: readonly string[] = [
  "오늘 점심 뭐 먹지?",
  "늦잠 자서 지각할 뻔했어",
  "주말에 집에서 푹 쉴 거야",
] as const;

export const VOICE_METADATA: readonly VoiceMeta[] = [
  {
    key: "gyeongsang",
    indexLabel: "01",
    title: "구수한 경상도 사투리",
    subtitle: "정겹고 걸쭉한 영남 토박이 말투",
    sealChar: "慶",
    sampleLine: "오늘 점심은 뭐 묵을라 카노? 국밥 한 그릇 땡기는데 마.",
    description:
      "단호하면서도 정이 넘치는 경상도 특유의 리듬과 생활 어휘로 원문의 감정을 구수하게 살립니다.",
    imageSrc: "/src/assets/images/vignette_gyeongsang_1795587100975.jpg",
    imageAlt: "소나무 가지와 막사발, 바다가 어우러진 수묵담채 삽화",
    imageScaleClass: "scale-[1.28]",
    accentTextClass: "text-[#2E4A43]",
    sealBgClass: "border-[#2E4A43]/35 text-[#2E4A43]",
  },
  {
    key: "joseonRoyal",
    indexLabel: "02",
    title: "조선시대 왕·대감님 사극 톤",
    subtitle: "위엄과 품격이 서린 궁궐·사대부 말투",
    sealChar: "王",
    sampleLine: "어허, 오늘 오시 수라상에는 무엇을 올림이 마땅하겠느냐.",
    description:
      "소소한 현대의 일상도 근엄한 궁중 어휘와 하오체·하소서체로 격상시켜 묵직한 웃음을 빚습니다.",
    imageSrc: "/src/assets/images/vignette_joseon_king_1795587101740.jpg",
    imageAlt: "익선관과 매화 그림 부채가 놓인 수묵담채 삽화",
    imageScaleClass: "scale-[1.08]",
    accentTextClass: "text-[#9C2F24]",
    sealBgClass: "border-[#9C2F24]/40 text-[#9C2F24]",
  },
  {
    key: "joseonTavern",
    indexLabel: "03",
    title: "조선시대 주막 백성 톤",
    subtitle: "국밥에 탁배기 곁들인 장터 민초 입담",
    sealChar: "酒",
    sampleLine: "아이고, 오늘 낮참엔 대체 뭘 먹어야 속이 든든허려나 몰러유.",
    description:
      "장터 주막 평상에서 오가는 넉살 좋은 감탄사와 해학 넘치는 구어체로 정겹게 풀어냅니다.",
    imageSrc: "/src/assets/images/vignette_joseon_jumak_1795587104089.jpg",
    imageAlt: "막걸리 항아리와 바가지, 청사초롱이 그려진 수묵담채 삽화",
    imageScaleClass: "scale-[1.08]",
    accentTextClass: "text-[#784E27]",
    sealBgClass: "border-[#784E27]/35 text-[#784E27]",
  },
] as const;
