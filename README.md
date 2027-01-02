# SlovaSofi

Сайт школы словацкого языка: публичные страницы, кабинет преподавателя и кабинет ученика. Обычные HTML, CSS и JavaScript без сборки. Данные, вход и серверные функции работают в Supabase, сайт публикуется через GitHub Pages: https://alm1e.github.io/SlovaSofi/

## Где что лежит

| Папка | Содержимое |
| --- | --- |
| `*.html` | Страницы сайта |
| `assets/js`, `assets/css`, `assets/images` | Код, стили и картинки. |
| `supabase` | Миграции базы, серверные функции и SQL-проверки |
| `tests` | `unit`: быстрые проверки кода, `browser`: проверки в браузере, `cleanup`: очистка фотографий |
| `tools` | Переводы, аудит уроков, резервные копии |
| `docs` | Инструкции, [список](docs/README.md). |
| `artifacts` | Временные файлы и личные копии, в Git не попадают |

Тексты кабинетов на всех языках: `teacher-locales.js` и `student-locales.js`. Словацкий и казахский переводы: `locales.js`, см. [tools/README.md](tools/README.md).

## Проверка

```sh
node --test tests/unit/*.test.js tests/cleanup/*.test.cjs tools/backups/*.test.cjs
node tests/browser/run.cjs
```

## Публикация

GitHub Pages обновляет только страницы; служебные папки на сайт не попадают (`_config.yml`). Функция `student-lessons` использует четыре файла из `assets/js`: `table.js`, `fill-blanks.js`, `exercise-format.js`, `photo-annotations.js`. После изменения любого из них или самой функции её нужно опубликовать отдельно, иначе сайт и сервер разойдутся:

```sh
supabase functions deploy student-lessons --project-ref vvrxhiextryjnzpxvals --use-api
```

Новый внешний скрипт нужно добавить в `Content-Security-Policy` страницы, иначе браузер его не запустит. Скрипты внутри страницы запрещены, весь код лежит в `assets/js`.

## Правила

- Регулярно делать резервные копии, чтобы не терять актуальные версии сайта: [инструкция](docs/BACKUPS_QUICK_START.md).
- Проверять телефон, маленькие и большие экраны.
- Подгонять размеры фотографий.
