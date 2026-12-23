# Почта школы: приглашения и смена пароля

Сайт отправляет два вида писем: приглашение ученика или учителя и ссылку для смены пароля.
Без своей почтовой службы Supabase отправляет их через встроенную тестовую почту: всего несколько писем в час на всю школу и без гарантии доставки.

Саморегистрация закрыта (Authentication → Sign In / Providers → Allow new users to sign up выключено). Новые аккаунты появляются только по приглашению.
Переключатель самого провайдера **Email** там же должен оставаться включённым, иначе никто не сможет войти.

## Вариант без своего домена: Gmail

Подходит для небольшой школы, бесплатно.

1. Создайте отдельный ящик школы на gmail.com. Личный лучше не использовать: его адрес увидят все ученики.
2. В этом ящике откройте <https://myaccount.google.com/security> и включите **двухэтапную аутентификацию**.
3. Откройте <https://myaccount.google.com/apppasswords>, введите название `SlovaSofi` и нажмите «Создать». Google покажет пароль из 16 букв. Он показывается один раз.
4. Откройте <https://supabase.com/dashboard/project/vvrxhiextryjnzpxvals/auth/smtp> и включите **Enable custom SMTP**.
5. Заполните поля и сохраните:

| Поле | Значение |
|---|---|
| Sender email | адрес нового ящика |
| Sender name | `SlovaSofi` |
| Host | `smtp.gmail.com` |
| Port | `465` |
| Username | адрес нового ящика целиком |
| Password | 16 букв из шага 3, без пробелов |

Пароль вводите только в Supabase. Не добавляйте его в файлы сайта и не отправляйте в чат.

После включения Supabase разрешает 30 писем в час. Это число меняется в Authentication → Rate Limits.

## Если появится свой домен

Подключите его к Resend или Brevo и замените данные в тех же полях. Письма будут приходить с адреса школы, например `info@ваш-домен`, и реже попадать в спам.

## Тексты писем

Authentication → Emails → Templates. Вставьте тему и текст, сохраните. `{{ .ConfirmationURL }}` не меняйте: это личная ссылка получателя.

### Invite user

Тема: `SlovaSofi: запрошення / приглашение / invitation`

```html
<h2>SlovaSofi</h2>
<p>Вас запросили до кабінету школи SlovaSofi. Натисніть кнопку та створіть пароль.</p>
<p>Вас пригласили в кабинет школы SlovaSofi. Нажмите кнопку и создайте пароль.</p>
<p>You are invited to the SlovaSofi school. Press the button and create a password.</p>
<p><a href="{{ .ConfirmationURL }}" style="display:inline-block;padding:14px 24px;border-radius:12px;background:#116744;color:#ffffff;text-decoration:none;font-weight:bold">Відкрити / Открыть / Open</a></p>
<p style="color:#666666;font-size:13px">Посилання діє обмежений час і лише один раз. / Ссылка действует ограниченное время и только один раз. / The link works once and for a limited time.</p>
```

### Reset password

Тема: `SlovaSofi: новий пароль / новый пароль / new password`

```html
<h2>SlovaSofi</h2>
<p>Натисніть кнопку, щоб створити новий пароль. Якщо ви цього не просили, нічого не робіть.</p>
<p>Нажмите кнопку, чтобы создать новый пароль. Если вы этого не просили, ничего не делайте.</p>
<p>Press the button to create a new password. If you did not ask for this, ignore this email.</p>
<p><a href="{{ .ConfirmationURL }}" style="display:inline-block;padding:14px 24px;border-radius:12px;background:#116744;color:#ffffff;text-decoration:none;font-weight:bold">Новий пароль / Новый пароль / New password</a></p>
```

## Проверка

1. На странице входа введите свою почту и нажмите «Забыли пароль?». Письмо должно прийти от `SlovaSofi`. Проверьте и папку «Спам».
2. Пригласите в тестовый класс свой второй адрес и откройте ссылку из письма.

Если письма нет, причина записана в Supabase → Logs → Auth. `Username and Password not accepted` значит, что введён обычный пароль Google вместо пароля приложения.

## Если ссылка не открывается

- Ссылка одноразовая и со временем перестаёт работать. Новую можно получить кнопкой «Забыли пароль?» на странице входа.
- В Authentication → URL Configuration в Redirect URLs должно быть `https://alm1e.github.io/SlovaSofi/**`.
