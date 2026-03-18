import type { DiaryAdapter, Mark, Lesson } from "./_types";

const BASE = "https://petersburgedu.ru/api";

export const petersburgedu: DiaryAdapter = {
  id: "petersburgedu",

  async authenticate(cfg) {
    if (cfg.token) return cfg.token;

    const res = await fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        login: cfg.login,
        password: cfg.password,
      }),
    });

    if (!res.ok) {
      throw new Error(`Auth failed: ${res.status} ${res.statusText}`);
    }

    const data = (await res.json()) as { token: string };
    return data.token;
  },

  async getMarks(token, from, to) {
    const params = new URLSearchParams({
      from: from.toISOString().slice(0, 10),
      to: to.toISOString().slice(0, 10),
    });

    const res = await fetch(`${BASE}/journal/marks?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      throw new Error(`getMarks failed: ${res.status}`);
    }

    const data = (await res.json()) as Array<{
      subject_name: string;
      value: number;
      weight: number;
      date: string;
      comment?: string;
    }>;

    return data.map(
      (m): Mark => ({
        subject: m.subject_name,
        value: m.value,
        weight: m.weight ?? 1,
        date: m.date,
        comment: m.comment,
      })
    );
  },

  async getSchedule(token, week) {
    const params = new URLSearchParams({
      week: week.toISOString().slice(0, 10),
    });

    const res = await fetch(`${BASE}/journal/schedule?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      throw new Error(`getSchedule failed: ${res.status}`);
    }

    const data = (await res.json()) as Array<{
      subject_name: string;
      date: string;
      start_time: string;
      end_time: string;
      room?: string;
      teacher_name?: string;
      homework?: string;
    }>;

    return data.map(
      (l): Lesson => ({
        subject: l.subject_name,
        date: l.date,
        startTime: l.start_time,
        endTime: l.end_time,
        room: l.room,
        teacher: l.teacher_name,
        homework: l.homework,
      })
    );
  },
};
