# Boris Stankov — Portfolio

**Live:** [https://boris-the-dev.milo-studio.org/](https://boris-the-dev.milo-studio.org/)

## Три стиля

Один и тот же контент из `src/data.ts` в трёх оформлениях. Каждое - отдельная
страница со своим кодом, стили друг от друга не зависят:

| Адрес | Стиль |
| --- | --- |
| [`/`](https://boris-the-dev.milo-studio.org/) | Авангард, основная страница: наклон 12°, плакатный шрифт, плоские цвета, 3D-сцены |
| [`/metro/`](https://boris-the-dev.milo-studio.org/metro/) | Метро: проекты - станции на схеме линий |
| [`/shelf/`](https://boris-the-dev.milo-studio.org/shelf/) | Полка: проекты стоят как товары в супермаркете |

Полный переключатель - в подвале каждой страницы, вверху авангарда и полки он без
метро. Список стилей лежит в `src/lib/styles.ts`: новый стиль добавляется туда, в
`vite.config.ts` и в свою папку с `index.html`.

Старые адреса `/avant/` и `/services/` ведут на новые: файл `_redirects`
пишет `scripts/postbuild.mjs`.

## Стек

- **Vite 5** + **Vue 3** (`<script setup>`, Composition API)
- **TypeScript**
- **Vue Router** (страницы `/metro/` и `/metro/services` стиля «Метро»)
- **Tailwind CSS** (только «Метро») — дизайн-система на CSS-переменных (dark/light)
- **Lenis** — плавный скролл (с уважением к `prefers-reduced-motion`)
- **lucide-vue-next** — иконки
- Анимации появления — своя директива `v-reveal` на IntersectionObserver (без тяжёлых зависимостей)

## Особенности

- Переключатель языка RU/EN (сохраняется в localStorage)
- Тёмная/светлая тема без вспышки (FOUC) — тема применяется до рендера
- Полностью адаптивно, без горизонтального скролла
- Доступность: focus-ring, `prefers-reduced-motion`, aria-labels
- SEO: мета-теги, Open Graph, Twitter Cards, JSON-LD (Schema.org Person), `robots.txt`, `sitemap.xml`, `manifest.webmanifest`
- Статический OG-образ и favicon
- Яндекс.Метрика: SPA-хиты на каждый переход роутера, цели на контакты, проекты, фильтры метро и переключение темы
- Деплой на Cloudflare Workers через GitHub Actions; неизвестный адрес открывает основную страницу через `404.html`

## Структура

```
index.html            # авангард: основная страница, SEO мета + JSON-LD
metro/, shelf/        # index.html двух других стилей
vite.config.ts        # три страницы сборки
wrangler.jsonc        # Cloudflare Worker сайта: домен и файлы dist/
src/
  main.ts             # метро, bootstrap: тема, язык, роутер, аналитика
  router.ts           # Vue Router (/metro/, /metro/services)
  i18n.ts             # реактивный язык + t()/tl()
  data.ts             # единый источник контента (RU/EN)
  style.css           # Tailwind + токены темы + reveal
  directives/reveal.ts
  lib/                # theme, scroll (lenis), asset, analytics (Метрика)
    lead/             # заявка: поля, проверка, отправка
  components/         # Navbar, Footer, SectionHeading, ThemeToggle, metro/*
    sections/         # Hero, About, Projects, Experience, Approach, WhyMe, …
  views/              # Home.vue, ServicesView.vue
  variants/           # avant/, shelf/ и общее для них shared/
public/               # icon.png, og.png, robots, sitemap, manifest, images, _headers
  films/              # готовые кадры и видео 3D-сцен
worker/               # код воркеров: заявки в Telegram (wrangler.jsonc внутри), видео по частям (site.ts)
scripts/postbuild.mjs # 404.html, metro/services/, _redirects
scripts/render/       # трассировщик лучей, сцены, проверка контактов
.github/workflows/    # деплой на Cloudflare Workers
```

## Запуск

```bash
npm install
npm run dev        # разработка → http://localhost:5173
npm run build      # production → dist/
npm run preview    # предпросмотр собранного
npm run typecheck  # vue-tsc --noEmit
npm test           # логика страниц, воркер и физика 3D-сцен (Node 23.6+)
```

## 3D-сцены

Сцены новых стилей посчитаны заранее своим трассировщиком лучей на WebGL2
(`scripts/render/`), в браузер уходят только видео и картинки. Фон рендера
совпадает с цветом страницы, поэтому у видео не видно границ.

Предметы касаются друг друга, но не пересекаются и не висят: движение считает
`physics.js` (проверяется тестами), а `check.js` измеряет зазоры и
проникновения в каждой сцене по тем же функциям расстояния, по которым она
рисуется.

```bash
node scripts/render/server.mjs   # http://localhost:3310 - счёт кадров в .render/
scripts/render/encode.sh         # кадры → public/films/ (нужны ffmpeg и cwebp)
```

## Контент

Весь контент правится в `src/data.ts` (двуязычный). Данные — из реального
GitHub (`github.com/undemorbe`).

## Заявки

На сайте два способа связи: ссылка на Telegram и форма заявки. Форма отправляет
заявку в Cloudflare Worker (`worker/`), а он пересылает её в Telegram от имени
бота. Проверка полей общая для сайта и воркера: `src/lib/lead/lead.ts`. Воркер
принимает запросы только с адресов из `ALLOWED_ORIGINS` и не больше трёх в
минуту с одного IP, сами заявки нигде не хранит.

Адрес воркера сайт берёт из `VITE_LEAD_URL`. Пока он не задан, форма и ссылки
на неё в production не показываются.

Настройка, один раз:

1. Создать бота у [@BotFather](https://t.me/BotFather), открыть его и нажать
   Start: первым бот написать не может.
2. Узнать свой chat id: открыть `https://api.telegram.org/bot<токен>/getUpdates`
   и взять `message.chat.id`.
3. Войти в Cloudflare, задать секреты и выложить воркер:

   ```bash
   npm run worker -- login
   npm run worker -- secret put TELEGRAM_BOT_TOKEN
   npm run worker -- secret put TELEGRAM_CHAT_ID
   npm run worker -- deploy
   ```

4. Адрес из вывода `deploy` записать в переменную репозитория `VITE_LEAD_URL`
   (Settings → Secrets and variables → Actions → Variables) и перезапустить
   деплой сайта.

Локально `npm run worker -- dev` поднимает воркер на `http://localhost:8787`,
туда же смотрит форма в `npx vite --port 5179`. Токен и chat id для него лежат в
`worker/.dev.vars`; этот файл не коммитить, `.gitignore` в репозитории нет.

## Аналитика (Яндекс.Метрика)

Код инициализации — `src/lib/analytics.ts`. Метрика
включается только в production-сборке и только если задан `VITE_YM_ID`, так что
`npm run dev` в статистику не попадает.

- Локально ID берётся из `.env.production` (в репозиторий не коммитится).
- В CI он приходит из переменной репозитория `VITE_YM_ID`
  (Settings → Secrets and variables → Actions → Variables).
- Форк без этой переменной собирается без аналитики.

Цели (`reachGoal`) нужно один раз создать в интерфейсе Метрики с теми же
идентификаторами: `telegram`, `lead`, `github`, `project_live`,
`project_breakdown`, `station`, `line_filter`, `theme`, `lang`, `style`. Запись сессий (Вебвизор) включается через `VITE_YM_WEBVISOR=true`.

## Деплой

Сайт отдаёт Cloudflare Worker `portfolio-site` (`wrangler.jsonc`) по адресу
`boris-the-dev.milo-studio.org`. Это файлы из `dist/`; свой код (`worker/site.ts`)
работает только для `.mp4`: статика Workers не умеет отдавать файл по частям, а
Safari без этого не играет видео. Корень `milo-studio.org` оставлен сайту студии.

Push в `main` запускает `.github/workflows/deploy.yml`: typecheck → build →
`wrangler deploy` для воркера заявок и для сайта. DNS-запись поддомена и
сертификат wrangler создаёт сам.

Настройка, один раз:

1. Домен `milo-studio.org` должен быть в том же аккаунте Cloudflare, что и
   воркеры, со статусом Active. Если он куплен у другого регистратора: Add a
   domain в Cloudflare, затем у регистратора заменить NS на выданные.
2. Включить для домена SSL/TLS → Edge Certificates → Always Use HTTPS.
3. Создать API-токен этого аккаунта с двумя правами: Workers - Admin на все
   Workers и Zone → Workers Routes → Write на `milo-studio.org`. Admin нужен для
   первой выкладки: Editor не может создать новый воркер, и wrangler падает с
   «No access to the specified resource». Потом его можно понизить до Editor.
   Записать токен и Account ID в секреты репозитория:

   ```bash
   gh secret set CLOUDFLARE_API_TOKEN
   gh secret set CLOUDFLARE_ACCOUNT_ID
   ```

Проверить сборку локально в рантайме Workers: `npm run build`, затем
`npx wrangler@4 dev`.

### Старый адрес

На `undemorbe.github.io/Portfolio/` осталась последняя версия, выложенная на
GitHub Pages, она больше не обновляется. Когда новый адрес проверен (в том числе
из России без VPN: провайдеры ограничивают трафик к Cloudflare), старый
переводится на него настройкой Custom domain в Settings → Pages или командой:

```bash
gh api -X PUT repos/undemorbe/Portfolio/pages -f cname=boris-the-dev.milo-studio.org
```

После этого `https://undemorbe.github.io` можно убрать из `ALLOWED_ORIGINS` в
`worker/wrangler.jsonc`.
