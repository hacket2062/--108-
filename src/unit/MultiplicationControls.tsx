const formatNumber = new Intl.NumberFormat("zh-TW");

export function MultiplicationBoard({ factors }: { factors: readonly [number, number] }) {
  const [quantity, multiplier] = factors;
  const ones = multiplier % 10;
  const tens = multiplier - ones;
  return (
    <section className="space-y-3 rounded-xl border border-[#e6dfce] bg-[#faf7ee] p-3" aria-label="乘數位值拆解">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <p className="font-bold">乘數位值拆解</p>
        <p className="font-math font-bold">{quantity} × {multiplier}</p>
      </div>
      <dl className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg border border-[#d4dfec] bg-white p-3">
          <dt className="text-sm font-semibold">先乘個位</dt>
          <dd className="font-math font-bold">{quantity} × {ones}</dd>
        </div>
        <div className="rounded-lg border border-[#d4dfec] bg-white p-3">
          <dt className="text-sm font-semibold">再乘十位代表的數</dt>
          <dd className="font-math font-bold">{quantity} × {tens}</dd>
        </div>
      </dl>
      <p className="text-sm text-[#37526d]">把這兩個算式的結果相加。</p>
    </section>
  );
}

export function MultiplicationAnswer({ factors, answer }: {
  factors: readonly [number, number];
  answer: string;
}) {
  return (
    <p className="flex flex-wrap gap-x-2 font-math font-bold">
      <span>{factors[0]}</span><span>×</span><span>{factors[1]}</span><span>＝</span>
      <span>{formatNumber.format(Number(answer))}</span>
    </p>
  );
}
