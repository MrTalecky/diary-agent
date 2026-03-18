import type { DiaryAdapter, Mark, Lesson } from "./_types";

/**
 * Adapter for NetSchool (Сетевой город / NetCity / SGO).
 * Base URL depends on regional deployment — set `base_url` in credentials.
 */
export const netschool: DiaryAdapter = {
  id: "netschool",

  async authenticate(cfg) {
    if (cfg.token) return cfg.token;

    const base = cfg.base_url;
    if (!base) throw new Error("netschool: base_url is required in credentials");

    const res = await fetch(`${base}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        loginType: "1",
        login: cfg.login,
        password: cfg.password,
        scid: cfg.school_id ?? "",
      }),
    });

    if (!res.ok) {
      throw new Error(`Auth failed: ${res.status} ${res.statusText}`);
    }

    const data = (await res.json()) as { at: string };
    return data.at;
  },

  async getMarks(token, from, to) {
    const base = extractBase(token);
    const params = new URLSearchParams({
      from: from.toISOString().slice(0, 10),
      to: to.toISOString().slice(0, 10),
    });

    const res = await fetch(`${base}/api/student/diary/marks?${params}`, {
      headers: { at: token },
    });

    if (!res.ok) {
      throw new Error(`getMarks failed: ${res.status}`);
    }

    const data = (await res.json()) as Array<{
      subjectName: string;
      mark: number;
      weight: number;
      date: string;
      description?: string;
    }>;

    return data.map(
      (m): Mark => ({
        subject: m.subjectName,
        value: m.mark,
        weight: m.weight ?? 1,
        date: m.date,
        comment: m.description,
      })
    );
  },

  async getSchedule(token, week) {
    const base = extractBase(token);
    const params = new URLSearchParams({
      week: week.toISOString().slice(0, 10),
    });

    const res = await fetch(`${base}/api/student/diary/schedule?${params}`, {
      headers: { at: token },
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

function extractBase(_token: string): string {
  // In a real implementation, base_url would be stored alongside the token.
  // For now, this adapter requires re-reading config for the base_url.
  // This is a known limitation — production adapters should cache the base_url.
  throw new Error(
    "netschool: extractBase not implemented — pass base_url via config"
  );
}
