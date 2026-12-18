const label = (day: string) => `${Number(day.slice(5, 7))}/${Number(day.slice(8))}`;

export function ActivityChart({ data }: { data: { day: string; count: number }[] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const max = Math.max(1, ...data.map((item) => item.count));

  return (
    <section className="flex flex-col rounded-3xl bg-brand-orange p-5 text-white">
      <h2 className="text-sm">최근 {data.length}일 작성 글</h2>
      <p className="mt-1 text-4xl font-semibold">
        {total.toLocaleString("ko-KR")}
        <span className="ml-1 text-lg font-normal">건</span>
      </p>

      <div aria-hidden className="mt-4 flex min-h-40 flex-1 items-stretch gap-0.5 border-b border-white/50">
        {data.map((item) => (
          <div key={item.day} className="group relative flex flex-1 items-end justify-center">
            <div
              className="w-full max-w-6 rounded-t bg-white/85 group-hover:bg-white"
              style={{ height: `${(item.count / max) * 80}%` }}
            />
            <span className="pointer-events-none absolute top-0 left-1/2 z-10 hidden -translate-x-1/2 rounded-lg bg-black px-2 py-1 text-xs whitespace-nowrap group-hover:block">
              {label(item.day)} · {item.count}건
            </span>
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-1 flex justify-between text-xs">
        <span>{label(data[0].day)}</span>
        <span>{label(data[Math.floor(data.length / 2)].day)}</span>
        <span>오늘</span>
      </div>

      <table className="sr-only">
        <caption>날짜별 작성 글 수</caption>
        <tbody>
          {data.map((item) => (
            <tr key={item.day}>
              <th scope="row">{item.day}</th>
              <td>{item.count}건</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
