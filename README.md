# diary-agent

Self-hosted AI-агент для мониторинга успеваемости школьника.

Один `docker compose up` — и всё работает: синхронизация оценок, AI-анализ, веб-дашборд, алерты в Telegram.

## Возможности

- **Адаптеры** — подключается к разным электронным дневникам (Петербургское образование, Дневник.ру, Сетевой город). Написать свой = один файл.
- **AI-агент** — анализирует оценки, находит паттерны, предупреждает о проблемах. Работает с любым OpenAI-совместимым LLM (локальный Qwen, Claude, GPT).
- **Memory** — агент ведёт MEMORY.md с выводами и паттернами. Читаемый plain markdown.
- **Дашборд** — карточки предметов с трендами, средневзвешенная, последние оценки.
- **Чат** — задайте вопрос об успеваемости на естественном языке.
- **График** — оценки по предметам с фильтрами, recharts.
- **Алерты** — Telegram-уведомления при плохих оценках.

## Быстрый старт

```bash
# 1. Склонируйте
git clone https://github.com/yourname/diary-agent.git
cd diary-agent

# 2. Настройте
cp config.example.json config.json
# Отредактируйте: адаптер, credentials, LLM, Telegram

# 3. Запустите
docker compose up -d
```

Откройте http://localhost:3000

## Без Docker

```bash
npm install
npm run dev        # веб-интерфейс
npm run sync       # синхронизация в отдельном терминале
```

## Конфигурация

```jsonc
{
  "adapter": "petersburgedu",       // какой дневник
  "credentials": { "token": "..." }, // авторизация
  "student_id": "427455",
  "sync_cron": "*/30 * * * *",      // как часто синхронизировать
  "llm": {
    "base_url": "http://localhost:1234/v1",  // LM Studio, Ollama, OpenAI...
    "model": "qwen2.5-32b"
  },
  "alerts": {
    "telegram_token": "...",
    "chat_id": "..."
  },
  "thresholds": {
    "warn_below": 3.5,
    "alert_below": 3
  }
}
```

## Адаптеры

| Адаптер | Регион | ID |
|---------|--------|----|
| Петербургское образование | Санкт-Петербург | `petersburgedu` |
| Дневник.ру | Вся Россия | `dnevnik-ru` |
| Сетевой город | Многие регионы | `netschool` |

Хотите добавить свой дневник? Смотрите [CONTRIBUTING.md](CONTRIBUTING.md).

## Архитектура

```
config.json → adapter → sync (cron) → SQLite → agent (LLM) → MEMORY.md
                                                            → Telegram alert
                                        ↓
                                    Next.js UI (dashboard / chat / timeline)
```

## Лицензия

MIT
