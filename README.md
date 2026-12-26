# Girls Generation

Мини-приложение для Telegram с ежедневными заданиями и наградами. Баланс игрока загружается через Supabase после авторизации в Telegram.

![Вилла на закате](girls-generation-daily-claim-glints/assets/villa-sunset.webp)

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
