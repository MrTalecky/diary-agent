import { getSubjectSummaries } from "@/lib/queries";
import { Nav } from "@/components/nav";

function TrendArrow({ value }: { value: number }) {
  if (Math.abs(value) < 0.1) return <span className="text-gray-400">—</span>;
  if (value > 0)
    return <span className="text-green-600">↑ +{value.toFixed(1)}</span>;
  return <span className="text-red-600">↓ {value.toFixed(1)}</span>;
}

function gradeColor(avg: number): string {
  if (avg >= 4.5) return "border-green-400 bg-green-50";
  if (avg >= 3.5) return "border-yellow-400 bg-yellow-50";
  return "border-red-400 bg-red-50";
}

export const dynamic = "force-dynamic";

export default function Dashboard() {
  const summaries = getSubjectSummaries();

  return (
    <>
      <Nav />
      <main className="max-w-5xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Успеваемость</h1>

        {summaries.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-lg">Нет данных</p>
            <p className="text-sm mt-2">
              Настройте config.json и запустите синхронизацию
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {summaries.map((s) => (
              <div
                key={s.subject}
                className={`rounded-xl border-2 p-4 ${gradeColor(s.weightedAverage)}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-base">{s.subject}</h3>
                  <TrendArrow value={s.weekTrend} />
                </div>
                <div className="text-3xl font-bold mb-2">
                  {s.weightedAverage.toFixed(1)}
                </div>
                <div className="text-sm text-gray-600 mb-1">
                  Средняя: {s.average.toFixed(2)} · Оценок: {s.count}
                </div>
                <div className="flex gap-1.5 mt-2">
                  {s.lastFive.map((v, i) => (
                    <span
                      key={i}
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-md text-sm font-medium ${
                        v >= 4
                          ? "bg-green-200 text-green-800"
                          : v >= 3
                            ? "bg-yellow-200 text-yellow-800"
                            : "bg-red-200 text-red-800"
                      }`}
                    >
                      {v}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
