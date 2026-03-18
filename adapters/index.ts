import type { DiaryAdapter } from "./_types";
import { petersburgedu } from "./petersburgedu";
import { dnevnikRu } from "./dnevnik-ru";
import { netschool } from "./netschool";

const adapters: Record<string, DiaryAdapter> = {
  petersburgedu,
  "dnevnik-ru": dnevnikRu,
  netschool,
};

export function getAdapter(id: string): DiaryAdapter {
  const adapter = adapters[id];
  if (!adapter) {
    const available = Object.keys(adapters).join(", ");
    throw new Error(`Unknown adapter "${id}". Available: ${available}`);
  }
  return adapter;
}

export type { DiaryAdapter, Mark, Lesson } from "./_types";
