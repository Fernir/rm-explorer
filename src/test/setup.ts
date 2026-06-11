import { afterEach, beforeEach, vi } from 'vitest';

// jsdom не реализует scrollTo — глушим, чтобы не шуметь в логах роутера.
vi.stubGlobal('scrollTo', () => {});

// Чистое состояние между тестами: localStorage и тема на <html>.
beforeEach(() => {
   localStorage.clear();
   document.documentElement.removeAttribute('data-theme');
});

afterEach(() => {
   localStorage.clear();
});
