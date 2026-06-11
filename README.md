# Rick & Morty Explorer

Демонстрационное SPA поверх публичного [The Rick and Morty API](https://rickandmortyapi.com/)

## Возможности

- **Список персонажей** с серверной пагинацией.
- **Поиск и фильтры** (имя, вид, статус, пол) с дебаунсом и синхронизацией в URL —
  ссылку с результатами можно скопировать и переслать.
- **Страница персонажа** с деталями и списком эпизодов (батч-запрос `/episode/1,2,3`).
- **Избранное** на Pinia с сохранением в `localStorage`.
- **TanStack Query**: кэширование, `keepPreviousData` для плавной пагинации,
  префетч деталей при наведении на карточку, умные ретраи (404 не ретраится).

## Технологии

| Слой             | Инструмент                             |
| ---------------- | -------------------------------------- |
| Сборка           | Vite                                   |
| Фреймворк        | Vue 3                                  |
| Роутинг          | Vue Router 4                           |
| Состояние        | Pinia                                  |
| Серверные данные | TanStack Query (`@tanstack/vue-query`) |
| Стили            | SCSS                                   |

## Запуск

```bash
npm install
npm run dev        # дев-сервер на http://localhost:5173
```

## Сборка

```bash
npm run build      # type-check (vue-tsc) + production-сборка в dist/
npm run preview    # локальный предпросмотр собранной версии
```

## Структура

```
src/
├─ api/            # fetch-клиент и типизированные запросы к API
├─ components/     # переиспользуемые UI-компоненты
├─ composables/    # useDebounce и пр.
├─ constants/      # доменные константы (статусы, полы, опции фильтров)
├─ queries/        # хуки TanStack Query + query-ключи
├─ router/         # маршруты
├─ stores/         # Pinia-сторы
├─ styles/         # глобальные стили и токены
├─ types/          # типы доменной модели
└─ views/          # страницы (список, деталь, избранное, 404)
```

## Качество кода

```bash
npm run lint         # поиск багов (ESLint, без форматирования)
npm run lint:dup     # поиск дублирования (jscpd)
npm run type-check   # проверка типов (vue-tsc)
npm run test         # тесты (Vitest)
npm run test:coverage
```

## Лицензия

[MIT](LICENSE) © Fernir
