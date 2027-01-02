# Girls Generation

Мини-приложение для Telegram с ежедневными заданиями и наградами. Баланс игрока загружается через Supabase после авторизации в Telegram.

## Локальный просмотр

В корне репозитория запусти команду

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Открой [игру в браузере](http://127.0.0.1:8000/). Для проверки личного баланса и получения наград открой мини-приложение через Telegram.

## Файлы игры

- [index.html](index.html) в корне перенаправляет на страницу игры.
- [Страница игры](girls-generation-daily-claim-glints/index.html) содержит разметку, стили и игровую логику.
- [assets](girls-generation-daily-claim-glints/assets/) содержит фон виллы и иллюстрации заданий.

## Supabase и профиль читателя

[Подключение профиля и заявок по Telegram](supabase/README.md) дополняет [существующую Gacha](GACHA.md).

Локальные проверки с Node.js 24 выполняются из корня проекта. Для последнего теста нужен пакет `@electric-sql/pglite` версии 0.6.4. Тест создаёт базу в памяти и не подключается к рабочему Supabase.

```sh
node tests/cards.mjs
node tests/profile.mjs
npm install --no-save --no-package-lock @electric-sql/pglite@0.6.4
node tests/reader-db.mjs
```

Для проверки профиля, навигации и наград в браузере нужен Playwright. Тест использует локальные файлы и подменяет ответы Telegram и Supabase.

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node tests/profile-ui.cjs
```

Если Chrome уже установлен, можно указать путь к нему в переменной `CHROME_BIN` и пропустить установку Chromium.
