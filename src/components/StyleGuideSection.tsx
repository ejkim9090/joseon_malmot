export function StyleGuideSection() {
  const notes = [
    {
      num: "01",
      title: "구수한 경상도 사투리",
      detail:
        "짧고 힘 있는 억양 속에 다정한 속내가 묻어나는 영남 방언입니다. '~카노', '~아이가', '억수로', '단디' 같은 생활 어휘가 문장에 구수한 리듬을 더해 줍니다.",
    },
    {
      num: "02",
      title: "조선시대 왕·대감님 사극 톤",
      detail:
        "궁궐의 어전이나 대감댁 사랑채에서 들려올 법한 장중한 하오체와 해라체입니다. 사소한 일상사를 국사처럼 근엄하게 옮길수록 반전의 재미가 살아납니다.",
    },
    {
      num: "03",
      title: "조선시대 주막 백성 톤",
      detail:
        "장터 주막 평상에서 국밥과 탁배기를 나누며 건네는 민초들의 걸쭉한 입담입니다. 익살스러운 감탄사와 구어 어미가 정겨운 해학을 전합니다.",
    },
  ];

  return (
    <section
      id="guide"
      aria-labelledby="guide-heading"
      className="mx-auto mt-16 max-w-6xl border-t border-[#DED3C0] pt-10"
    >
      <div className="mb-6">
        <h2
          id="guide-heading"
          className="font-serif text-xl font-bold text-[#231E18]"
        >
          세 가지 말투의 결
        </h2>
        <p className="mt-1 text-xs text-[#6E6254]">
          같은 표준어라도 지역과 시대의 옷을 입으면 전혀 다른 풍경이 펼쳐집니다.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {notes.map((item) => (
          <div
            key={item.num}
            className="border-t border-[#D6C9B4] pt-4"
          >
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-semibold text-[#9C2F24] tabular-nums">
                {item.num}
              </span>
              <h3 className="font-serif text-base font-bold text-[#231E18]">
                {item.title}
              </h3>
            </div>
            <p className="mt-2.5 text-sm leading-[1.75] text-[#5C5145] break-keep">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
