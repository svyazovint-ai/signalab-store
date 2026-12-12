# Запуск Signalab: незалежність від інших магазинів і HTTPS

План і причини: документ «Signalab: як не склеїтися з AllTest і momm» (11.12.2026).

## Правила назавжди
- Жодного посилання між Signalab і AllTest/momm/Prom в обидва боки (футер, описи, соцмережі, редиректи).
- Тексти Signalab ніколи не копіювати на Prom чи momm.
- Реквізити ФОП лише на /prodavets і в PDF-рахунку. Не в шапці, футері, schema.org.
- На сайті лише місто відправки, точну адресу складу не публікуємо.
- Окремі акаунти: Gmail, Search Console, GA4, Merchant Center, Meta Business, Нова Пошта (API-ключ), агрегатори.
- Google Ads: не рекламувати AllTest і Signalab за однаковими запитами (правило «нечесна перевага»).

## Що потрібно від власника
- [ ] Нова SIM, Viber і Telegram на ній → ввести в адмінці «Налаштування сайту».
- [x] Новий Gmail лише для Signalab: signalabua@gmail.com (12.12.2026).
- [x] Домен signalab.com.ua зареєстровано (12.12.2026); перевірити, що акаунт реєстратора не спільний з alltestua і momm.
- [ ] Окремий кабінет або API-ключ Нової Пошти.
- [ ] Свої фото топ-20 товарів ВЧ і оптики.
- [ ] Рішення з бухгалтером: той самий ФОП чи окремий продавець.

## Сервер і HTTPS (Hetzner + Cloudflare, сертифікат безкоштовний)
1. Домен → NS Cloudflare (тариф Free). DNS: `A @` і `A www` на IP сервера, обидва «Proxied» (помаранчева хмара).
2. SSL/TLS → режим **Full (strict)**. Edge Certificates: Always Use HTTPS = On, Min TLS = 1.2, Automatic HTTPS Rewrites = On.
3. Origin Server → Create Certificate (RSA, `signalab.com.ua` + `*.signalab.com.ua`, 15 років) → поставити на сервер у reverse-proxy (Caddy/Nginx).
4. Фаєрвол Hetzner: порти 80/443 відкрити лише для IP-діапазонів Cloudflare, щоб справжній IP сервера не світився.
5. www → без www: робить `src/proxy.ts` (301), додатково можна правилом Cloudflare.
6. HSTS (Edge Certificates) увімкнути через тиждень стабільної роботи.
7. Запасний варіант без Cloudflare: Caddy сам бере Let’s Encrypt і продовжує його (з 10.02.2027 сертифікати на 64 дні, з 2028 — на 45; тільки автопродовження).

## Тестовий стенд
- Змінна `STAGING_PASSWORD` → весь сайт за паролем, `X-Robots-Tag: noindex`, robots.txt `Disallow: /`.
- На бойовому сервері `STAGING_PASSWORD` не задавати.

## Аналітика (лише акаунти Signalab)
- `NEXT_PUBLIC_GA_ID` — GA4, `GOOGLE_SITE_VERIFICATION` — Search Console (HTML-тег), `BING_SITE_VERIFICATION` — Bing Webmaster.

## Перевірка перед запуском
```
npx tsx scripts/check-independence.ts http://localhost:3000
```
Унікальність текстів проти оригіналу з Prom, згадки й посилання alltest/momm/prom.ua на всіх сторінках, EXIF/XMP у фото. Має завершитися «Все чисто».

## Таблиця товарів (ціни без ПДВ і вкл/викл)
Головне джерело цін і видимості товарів — Google-таблиця «Signalab — товары и цены» (власник веде її сам).
Колонки: Товар, Раздел, Цена без НДС, На сайте (ДА/НЕТ), Ссылка (не менять). Ключ — slug із посилання.
- `PRICE_SHEET_URL` — посилання на таблицю (звичайне …/edit, сайт сам перетворить на CSV-експорт). Таблиця має бути доступна за посиланням на читання (або «Опублікувати в інтернеті → CSV» і вставити це посилання).
- `PRICE_SHEET_SYNC_KEY` — ключ для `POST /sync/price-sheet` (заголовок `x-sync-key`); якщо не задано, використовується `PAYLOAD_SECRET`.
- `PRICE_SHEET_EVERY_MIN` — як часто перевіряти (типово 5 хв). Таймер у `src/instrumentation.ts`, сторінки оновлюються одразу після зміни.
- ДА → товар опубліковано; НЕТ → чернетка (зникає з каталогу, пошуку, sitemap, llms.txt і кошика). Без ціни товар не вмикається.
- Помилки в таблиці (не число, не ДА/НЕТ, невідоме посилання) не ламають сайт: рядок пропускається, звіт — в адмінці «Журнал синхронізації».
- Після seed-скриптів: `npx tsx scripts/price-sheet.ts apply <csv|URL>`. Нові товари для таблиці: `npx tsx scripts/price-sheet.ts export нові.csv`.
