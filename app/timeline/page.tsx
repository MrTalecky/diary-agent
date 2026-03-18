"use client";

import { useState, useEffect, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Nav } from "@/components/nav";

interface MarkRow {
  subject: string;
  value: number;
  date: string;
  weight: number;
}

const COLORS = [
  "#2563eb", "#dc2626", "#16a34a", "#ca8a04", "#9333ea",
  "#0891b2", "#e11d48", "#65a30d", "#c026d3", "#ea580c",
];

export default function TimelinePage() {
  const [marks, setMarks] = useState<MarkRow[]>([]);
  const [days, setDays] = useState(90);
  const [selectedSubjects, setSelectedSubjects] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch(`/api/marks?days=${days}`)
      .then((r) => r.json())
      .then((data) => {
        setMarks(data.marks ?? []);
        setSelectedSubjects(
          new Set((data.marks ?? []).map((m: MarkRow) => m.subject))
        );
      });
  }, [days]);

  const subjects = useMemo(
    () => [...new Set(marks.map((m) => m.subject))].sort((a, b) => a.localeCompare(b, "ru")),
    [marks]
  );

  const chartData = useMemo(() => {
    const byDate: Record<string, Record<string, number[]>> = {};
    for (const m of marks) {
      if (!selectedSubjects.has(m.subject)) continue;
      if (!byDate[m.date]) byDate[m.date] = {};
      if (!byDate[m.date][m.subject]) byDate[m.date][m.subject] = [];
      byDate[m.date][m.subject].push(m.value);
    }

    return Object.entries(byDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, subjects]) => {
        const point: Record<string, string | number> = { date };
        for (const [subj, vals] of Object.entries(subjects)) {
          point[subj] = parseFloat(
            (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)
          );
        }
        return point;
      });
  }, [marks, selectedSubjects]);

  function toggleSubject(subj: string) {
    setSelectedSubjects((prev) => {
      const next = new Set(prev);
      if (next.has(subj)) next.delete(subj);
      else next.add(subj);
      return next;
    });
  }

  return (
    <>
      <Nav />
      <main className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">График оценок</h1>
          <select
            value={days}
            onChange={(e) => setDays(parseInt(e.target.value, 10))}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
          >
            <option value={30}>30 дней</option>
            <option value={90}>90 дней</option>
            <option value={180}>Полгода</option>
            <option value={365}>Год</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {subjects.map((subj, i) => (
            <button
              key={subj}
              onClick={() => toggleSubject(subj)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                selectedSubjects.has(subj)
                  ? "text-white border-transparent"
                  : "bg-white text-gray-500 border-gray-300"
              }`}
              style={
                selectedSubjects.has(subj)
                  ? { backgroundColor: COLORS[i % COLORS.length] }
                  : undefined
              }
            >
              {subj}
            </button>
          ))}
        </div>

        {chartData.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            Нет данных за выбранный период
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <ResponsiveContainer width="100%" height={450}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(v) => {
                    const d = new Date(v);
                    return `${d.getDate()}.${String(d.getMonth() + 1).padStart(2, "0")}`;
                  }}
                />
                <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} />
                <Tooltip />
                <Legend />
                {subjects
                  .filter((s) => selectedSubjects.has(s))
                  .map((subj, i) => (
                    <Line
                      key={subj}
                      type="monotone"
                      dataKey={subj}
                      stroke={COLORS[i % COLORS.length]}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      connectNulls
                    />
                  ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </main>
    </>
  );
}
