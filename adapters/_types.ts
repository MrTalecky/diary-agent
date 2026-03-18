export interface Mark {
  subject: string;
  value: number;
  weight: number;
  date: string;
  comment?: string;
}

export interface Lesson {
  subject: string;
  date: string;
  startTime: string;
  endTime: string;
  room?: string;
  teacher?: string;
  homework?: string;
}

export interface DiaryAdapter {
  id: string;
  authenticate(cfg: Record<string, string>): Promise<string>;
  getMarks(token: string, from: Date, to: Date): Promise<Mark[]>;
  getSchedule(token: string, week: Date): Promise<Lesson[]>;
}
