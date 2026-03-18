import type { DiaryAdapter, Mark, Lesson } from "./_types";

const BASE = "https://api.dnevnik.ru/v2";

export const dnevnikRu: DiaryAdapter = {
  id: "dnevnik-ru",

  async authenticate(cfg) {
    if (cfg.token) return cfg.token;

    const res = await fetch(`${BASE}/authorizations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        login: cfg.login,
        password: cfg.password,
        client_id: cfg.client_id,
        client_secret: cfg.client_secret,
        scope: "CommonInfo,ContactInfo,FriendsAndRelatives,EducationalInfo",
      }),
    });

    if (!res.ok) {
      throw new Error(`Auth failed: ${res.status} ${res.statusText}`);
    }

    const data = (await res.json()) as { accessToken: string };
    return data.accessToken;
  },

  async getMarks(token, from, to) {
    const params = new URLSearchParams({
      from: from.toISOString().slice(0, 10),
      to: to.toISOString().slice(0, 10),
    });

    const res = await fetch(`${BASE}/marks?${params}`, {
      headers: { "Access-Token": token },
    });

    if (!res.ok) {
      throw new Error(`getMarks failed: ${res.status}`);
    }

    const data = (await res.json()) as Array<{
      subjectName: string;
      value: string;
      weight: number;
      date: string;
      comment?: string;
    }>;

    return data.map(
      (m): Mark => ({
        subject: m.subjectName,
        value: parseInt(m.value, 10),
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

    const res = await fetch(`${BASE}/schedules?${params}`, {
      headers: { "Access-Token": token },
    });

    if (!res.ok) {
      throw new Error(`getSchedule failed: ${res.status}`);
    }

    const data = (await res.json()) as Array<{
      subjectName: string;
      date: string;
      startTime: string;
      endTime: string;
      room?: string;
      teacherName?: string;
      homework?: string;
    }>;

    return data.map(
      (l): Lesson => ({
        subject: l.subjectName,
        date: l.date,
        startTime: l.startTime,
        endTime: l.endTime,
        room: l.room,
        teacher: l.teacherName,
        homework: l.homework,
      })
    );
  },
};
