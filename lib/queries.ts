import { getDb, marks as marksTable, chatMessages } from "@/db";
import { desc, gte, asc } from "drizzle-orm";

export interface SubjectSummary {
  subject: string;
  average: number;
  weightedAverage: number;
  lastFive: number[];
  weekTrend: number; // positive = improving
  count: number;
}

export function getSubjectSummaries(days = 90): SubjectSummary[] {
  const db = getDb();
  const since = new Date();
  since.setDate(since.getDate() - days);
  const sinceStr = since.toISOString().slice(0, 10);

  const rows = db
    .select()
    .from(marksTable)
    .where(gte(marksTable.date, sinceStr))
    .orderBy(desc(marksTable.date))
    .all();

  const bySubject: Record<
    string,
    { values: number[]; weights: number[]; dates: string[] }
  > = {};

  for (const r of rows) {
    if (!bySubject[r.subject]) {
      bySubject[r.subject] = { values: [], weights: [], dates: [] };
    }
    bySubject[r.subject].values.push(r.value);
    bySubject[r.subject].weights.push(r.weight);
    bySubject[r.subject].dates.push(r.date);
  }

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekStr = weekAgo.toISOString().slice(0, 10);

  return Object.entries(bySubject)
    .map(([subject, data]) => {
      const sum = data.values.reduce((a, b) => a + b, 0);
      const weightedSum = data.values.reduce(
        (s, v, i) => s + v * data.weights[i],
        0
      );
      const totalWeight = data.weights.reduce((a, b) => a + b, 0);

      const thisWeek = data.values.filter(
        (_, i) => data.dates[i] >= weekStr
      );
      const prevWeek = data.values.filter(
        (_, i) => data.dates[i] < weekStr
      );

      const thisAvg =
        thisWeek.length > 0
          ? thisWeek.reduce((a, b) => a + b, 0) / thisWeek.length
          : 0;
      const prevAvg =
        prevWeek.length > 0
          ? prevWeek.reduce((a, b) => a + b, 0) / prevWeek.length
          : 0;

      return {
        subject,
        average: sum / data.values.length,
        weightedAverage: weightedSum / totalWeight,
        lastFive: data.values.slice(0, 5),
        weekTrend: thisWeek.length > 0 && prevWeek.length > 0 ? thisAvg - prevAvg : 0,
        count: data.values.length,
      };
    })
    .sort((a, b) => a.subject.localeCompare(b.subject, "ru"));
}

export function getMarksForTimeline(days = 90) {
  const db = getDb();
  const since = new Date();
  since.setDate(since.getDate() - days);
  const sinceStr = since.toISOString().slice(0, 10);

  return db
    .select()
    .from(marksTable)
    .where(gte(marksTable.date, sinceStr))
    .orderBy(asc(marksTable.date))
    .all();
}

export function getChatHistory(limit = 50) {
  const db = getDb();
  return db
    .select()
    .from(chatMessages)
    .orderBy(desc(chatMessages.createdAt))
    .limit(limit)
    .all()
    .reverse();
}

export function saveChatMessage(role: string, content: string) {
  const db = getDb();
  db.insert(chatMessages)
    .values({
      role,
      content,
      createdAt: new Date().toISOString(),
    })
    .run();
}
