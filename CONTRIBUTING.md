# Как добавить свой дневник

diary-agent использует adapter pattern — каждый электронный дневник это один TypeScript файл с единым интерфейсом. Добавить новый источник можно за 30 минут.

## Шаг 1: Создайте файл адаптера

```bash
cp adapters/petersburgedu.ts adapters/my-diary.ts
```

## Шаг 2: Реализуйте интерфейс

Откройте `adapters/_types.ts` — там 3 метода:

```typescript
export interface DiaryAdapter {
  id: string;
  authenticate(cfg: Record<string, string>): Promise<string>;
  getMarks(token: string, from: Date, to: Date): Promise<Mark[]>;
  getSchedule(token: string, week: Date): Promise<Lesson[]>;
}
```

### `authenticate`
Получает объект credentials из config.json. Возвращает токен (строку).
Если в config уже есть `token` — можно просто вернуть его.

### `getMarks`
Получает оценки за период. Каждая оценка:
```typescript
{
  subject: "Алгебра",
  value: 4,        // 1-5
  weight: 2,       // вес оценки (контрольная = 2, текущая = 1)
  date: "2025-03-18",
  comment: "к/р"   // опционально
}
```

### `getSchedule`
Получает расписание на неделю. Каждый урок:
```typescript
{
  subject: "Алгебра",
  date: "2025-03-18",
  startTime: "08:30",
  endTime: "09:15",
  room: "301",
  teacher: "Иванова А.П.",
  homework: "§15, №234-236"
}
```

## Шаг 3: Зарегистрируйте адаптер

В `adapters/index.ts` добавьте импорт и запись:

```typescript
import { myDiary } from "./my-diary.js";

const adapters: Record<string, DiaryAdapter> = {
  // ...existing
  "my-diary": myDiary,
};
```

## Шаг 4: Проверьте

```bash
# Создайте config.json с вашим адаптером
cp config.example.json config.json
# Отредактируйте adapter и credentials

# Запустите синхронизацию
npm run sync
```

## Checklist перед PR

- [ ] Адаптер реализует все 3 метода интерфейса
- [ ] Адаптер зарегистрирован в `adapters/index.ts`
- [ ] Даты возвращаются в формате ISO (YYYY-MM-DD)
- [ ] Оценки в шкале 1-5
- [ ] Ошибки аутентификации выбрасывают понятные сообщения
- [ ] Нет хардкод-зависимостей (base_url и credentials берутся из config)

## Структура проекта

```
adapters/
  _types.ts          — интерфейс (НЕ ТРОГАТЬ)
  index.ts           — реестр адаптеров
  petersburgedu.ts   — Петербургское образование
  dnevnik-ru.ts      — Дневник.ру
  netschool.ts       — Сетевой город
  your-adapter.ts    — ВАШ АДАПТЕР
```

## Полезные ссылки

Если вы реверсите API своего дневника, посмотрите вкладку Network в DevTools браузера при входе в дневник. Обычно это REST API с JWT-токеном.
