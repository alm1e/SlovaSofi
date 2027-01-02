# Supabase setup

Apply the database migration and deploy the Edge Functions after updating the application:

```sh
supabase db push --dry-run
supabase db push
supabase functions deploy manage-teachers
supabase functions deploy invite-student
supabase functions deploy student-lessons
supabase functions deploy calendar-invite
supabase functions deploy student-join --no-verify-jwt
```

## Recovering from the duplicate migration version `20261024`

Three migrations previously shared version `20261024`. The calendar migration keeps
that version; privilege hardening now uses `20261030`, and the lesson-progress reset
policy uses `20261031`. The reset policy can be reapplied safely if its SQL committed
before migration-history recording failed.

Before retrying an existing deployment, check the recorded migration in the Supabase
SQL Editor:

```sql
select version, name
from supabase_migrations.schema_migrations
where version = '20261024';
```

If the recorded name is `calendar_events`, run `supabase db push --dry-run`, inspect
the pending migrations, then run `supabase db push`. If no row exists, inspect the
dry-run output before pushing as usual.

If the name is different, reconcile the remote migration history with the SQL that
actually ran before pushing. Do not delete migration-history rows or mark migrations
as applied blindly: that can skip the calendar schema or other required changes.
Use `supabase migration list` to compare local and remote versions.

The role and class-isolation migration makes one account the platform administrator and gives one teacher permission to edit the shared lesson library; replace the two `example.com` addresses in it before running it on a new database. Teachers only see and manage their own classes and students; all teachers can view and assign shared lessons, while only the administrator and designated lesson editors can change lesson content.

Set the `APP_URL` function secret to the deployed site's origin (for example, `https://example.com`). The Edge Functions also require the standard `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` secrets. The service-role key must remain server-side and must never be added to the browser application.

The student-directory migration backfills existing linked students. Apply it before deploying the updated `invite-student` function; new invitations will then be available to add to another class without sending another email. The `student-lessons` function serves lesson and homework activities and stores student answer drafts and submitted progress. The live-lesson view subscribes to `student_lesson_progress`; the Realtime migration adds that table to Supabase's publication while existing row-level security keeps each teacher's visible progress limited to their classes.

Add the deployed `teacher.html`, `teacher-setup.html`, and `student.html` URLs to Supabase Auth's allowed redirect URLs. Teacher invitation links open the setup page so new teachers can enter their name and create a password before going to the dashboard.

The migration preserves existing class ownership and lesson records, removes the previous shared-workspace membership table, and enforces access in PostgreSQL row-level security in addition to the dashboard UI.

The calendar migrations add free in-app class scheduling with optional lesson links and one-time, daily, every-other-day, weekly, or selected-weekday recurrence. Run `supabase db push` to create the `calendar_events` table and update its recurrence rules; the dashboard will show a setup message if that table is missing. Redeploy `student-lessons` so students receive the selected weekdays with their class schedules. Calendar changes are delivered through Supabase Realtime; reminder sounds play only while the relevant dashboard is open and the browser allows audio. It does not create Google Meet links.

`20261225180000_hide_any_text_block.sql` lets the eye in a lesson hide any text block. Apply it before the site, or the eye on plain text shows an error.

`20261225120000_calendar_invitations.sql` adds single cancelled days and the "e-mail it to the teacher" choice, and limits planning to staff who may edit lessons. Apply it before deploying `student-lessons`, `calendar-invite` and the site, because all three read its columns. `calendar-invite` sends the session to its teacher as a calendar invitation through the school's Gmail. It needs two secrets: `SMTP_USER` (the school's address) and `SMTP_PASSWORD` (a Google app password). Without them sessions are saved and the page says that no e-mail was sent. Check the access rules with `supabase/tests/calendar-access.sql`.

`20261226090000_student_invites.sql` adds one-time registration links and hides students of personal classes from the director. Apply it before deploying `invite-student`, `student-join` and the site. `student-join` is public (`--no-verify-jwt`), because a new student has no account yet; the one-time link is the key, only its hash is stored, and it works for 14 days. Check the access rules with `supabase/tests/student-invites.sql`.

`20270102120000_answer_review_and_archive.sql` adds `review_lesson_answer`, which saves a teacher's review of one answer, and closes homework and recordings of archived classes. Apply it before the site, or saving a review shows an error. `supabase/tests/attack-matrix.sql` tries to reach other people's data in every known way and rolls everything back; each line must say OK.

The lesson-media migration creates public playback storage for teacher-uploaded audio and video files (up to 50 MB); only users allowed to edit lessons can upload to it. Apply the migration with `supabase db push` before using the media upload controls.
