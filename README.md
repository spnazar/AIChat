# AI Chat — Fullstack Web Application

Fullstack чат-приложение с интеграцией AI, голосовым вводом и обработкой ошибок.

---

## Стек технологий

| Слой | Технологии |
|------|-----------|
| Frontend | React 18, Tailwind CSS v3, Web Speech API |
| Backend | Node.js, Express.js |
| AI | Groq API — модель `llama-3.1-8b-instant` (бесплатный тир) |

---

## Структура проекта

```
chatgpt-app/
├── backend/
│   ├── server.js          # Express сервер, интеграция с Groq API
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── hooks/
    │   │   ├── useChat.js              # Логика чата, запросы к API, обработка ошибок
    │   │   └── useSpeechRecognition.js # Web Speech API — голосовой ввод
    │   ├── components/
    │   │   ├── Message.js              # Компонент сообщения (user / AI / error)
    │   │   ├── ChatInput.js            # Поле ввода, кнопки отправки и микрофона
    │   │   └── Icons.js                # SVG иконки
    │   ├── App.js                      # Корневой компонент, layout
    │   ├── App.css                     # Кастомные keyframe-анимации
    │   └── index.css                   # Tailwind directives + глобальные стили
    ├── tailwind.config.js
    └── postcss.config.js
```

---

## Соответствие требованиям

### 1. Frontend

| Требование | Реализация |
|-----------|-----------|
| Поле для ввода текста | `ChatInput.js` — автоматически расширяется, лимит 2000 символов со счётчиком |
| Кнопка отправки | Кнопка с иконкой, активна только при наличии текста, `Enter` для отправки |
| Кнопка микрофона | Кнопка с иконкой, пульсирующая анимация во время записи, кнопка Stop |
| React | React 18, компоненты разделены по ответственности |
| Tailwind CSS | Все стили через Tailwind utility-классы, `App.css` только для `@keyframes` |

### 2. Backend

| Требование | Реализация |
|-----------|-----------|
| Принимать текст от клиента | `POST /api/chat` — принимает `message` и `history` |
| Отправлять в AI API | Groq API (`llama-3.1-8b-instant`) — бесплатный тир, OpenAI-совместимый формат |
| Возвращать ответ на фронт | `{ reply: "...", usage: {...} }` |
| Node.js + Express | Express 4, разделение по middleware |

### 3. Голосовой ввод (усложнённый вариант)

| Требование | Реализация |
|-----------|-----------|
| Запись голоса с кнопки микрофона | `useSpeechRecognition.js` — старт/стоп через кнопку |
| Web Speech API | Используется нативный браузерный API, без внешних зависимостей |
| Подстановка текста в поле ввода | Через `ref.appendText()` в `ChatInput`, текст добавляется к уже введённому |

### 4. Обработка ошибок

**Backend — 6 уровней защиты:**
1. Валидация входных данных (пустой текст, превышение лимита, неверный тип)
2. Проверка наличия API ключа
3. Санитизация истории сообщений
4. Таймаут 25 секунд на запрос к Groq
5. Обработка HTTP ошибок от Groq API
6. Глобальный `error handler` для непойманных исключений

**Frontend — полное покрытие:**
- Таймаут 30 секунд с понятным сообщением
- Проверка `navigator.onLine` при сетевых ошибках
- Разные сообщения для каждого типа ошибки
- Кнопка **Retry** в bubble ошибки — повторяет последний запрос
- Toast-уведомления с автозакрытием через 4 секунды
- Ошибки микрофона: `not-allowed`, `no-speech`, `network`, `audio-capture`

### Индикатор загрузки (опционально)
- Анимированные typing dots в bubble ответа пока идёт запрос
- Статус `thinking…` в шапке с анимацией

---

## Быстрый старт

### 1. Получить бесплатный API ключ Groq

1. Зайти на [console.groq.com](https://console.groq.com)
2. Зарегистрироваться (через Google или GitHub)
3. API Keys → **Create API Key**
4. Скопировать ключ (начинается с `gsk_`)

### 2. Запустить Backend

```bash
cd backend
npm install

cp .env.example .env
# Открыть .env и вставить ключ:
# GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxx

npm start
# ✅ Server running on http://localhost:3001
# 🔑 GROQ_API_KEY: Configured ✓
```

### 3. Запустить Frontend

```bash
cd frontend
npm install
npm start
# Откроется http://localhost:3000
```

---

## API Reference

### `POST /api/chat`

```json
// Request
{
  "message": "Привет!",
  "history": [
    { "role": "user",      "content": "Предыдущий вопрос" },
    { "role": "assistant", "content": "Предыдущий ответ"  }
  ]
}

// Response 200
{ "reply": "Привет! Чем могу помочь?", "usage": { "total_tokens": 42 } }

// Response 400
{ "error": "Message exceeds 2000 character limit." }

// Response 504
{ "error": "AI service timed out. Please try again." }
```

### `GET /health`

```json
{ "status": "ok", "model": "llama-3.1-8b-instant", "provider": "groq" }
```

---

## Голосовой ввод — поддержка браузеров

| Браузер | Поддержка |
|---------|----------|
| Chrome / Edge | ✅ Полная |
| Safari | ✅ Полная |
| Firefox | ⚠️ Ограниченная |

> Требует HTTPS в production. На `localhost` работает без HTTPS.
