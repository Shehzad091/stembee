# STEMbee Learn: LMS plan

Status: **proposal, awaiting approval. Nothing built yet.**

A self-paced learning site at `learn.thestembee.com`, for children, built on the platform that already runs thestembee.com: the same accounts, the same parent–child links, the same admin console and the same Supabase project.

## Decisions made

| Question | Decision |
| --- | --- |
| Videos | YouTube, **unlisted** and **Made for kids**, shown inside the lesson page with YouTube's privacy-enhanced player |
| Access | Sign-up required. A parent requests a course for a child; an **admin approves after payment**, which is handled outside the website (bank transfer, JazzCash, Easypaisa) |
| Who uses it | Mostly **parents signed in on the child's behalf**, choosing the child's profile. Children who have their own login can use it directly |
| Language | Videos mix **Urdu and English**; the site's buttons and menus are in English |
| Cost | **$0**: YouTube (free), HostFast (already paid), Supabase free tier |

## How families will use it

1. Sign in once; the same account works on thestembee.com and learn.thestembee.com.
2. **"Who's learning?"**: pick a child's profile.
3. **My courses**: big, colourful cards with a progress path and a "Continue" button.
4. **Explore**: every course, with a free preview lesson and a **Request access** button that shows how to pay.
5. **Lesson page**: a short video, notes, downloadable worksheets, a quiz and, sometimes, a mini project to submit.
6. Stars for each finished lesson, badges for milestones, and a **certificate** at the end of each course.
7. Parents see each child's progress; they get an email when a course is unlocked.

Child safety: no comments, no chat, no ads from STEMbee, no public profiles. Videos play through YouTube's privacy-enhanced player, and lesson content only loads for children with access.

## How the admin runs it (in the existing admin console)

- **Course builder**: course → modules → lessons; reorder; for each lesson paste the YouTube link, write notes, upload worksheets, write quiz questions.
- **Access requests**: see who asked for which course, mark as approved once payment has arrived, or reject.
- **Project submissions**: view and leave feedback.
- **Progress**: see each child's progress in each course.

## Database additions

All follow the existing rules: row-level security on every table with default deny; roles checked only through the `private.*` helpers; tests proving one family can't see another's data.

| Table | Holds | Who can read |
| --- | --- | --- |
| `courses` (existing, new columns) | self-paced flag, thumbnail, summary, language label | everyone, if published |
| `course_modules` | a course's sections, in order | everyone, if published |
| `lessons` | title, type (video, reading, quiz, project), order, duration, free-preview flag; plus the **YouTube id, notes** (protected) | titles: everyone; protected content: only children with access, or anyone for preview lessons, through a database function that checks access |
| `lesson_materials` | worksheets and starter files, in a **private** storage bucket | only children with access, via short-lived download links |
| `course_access` | which child may take which course: pending, active or revoked; who approved it and when | the child's parents, the child, admins |
| `lesson_progress` | started or completed, and where the video was paused | the child's parents, the child, admins |
| `quiz_questions` | questions and options; **answers are never sent to the browser** | options: children with access; answers: admins only |
| `quiz_attempts` | score and answers for each try, marked by a database function | the child's parents, the child, admins |
| `project_submissions` | a link or file, a note, teacher feedback | the child's parents, the child, admins and reviewing teachers |
| `course_completions` | completion date and certificate code | the child's parents, the child, admins; the certificate code can be checked publicly |

A lesson counts as complete when about 90% of its video has been watched (tracked with YouTube's player API), or when its quiz or project is done.

## Technical approach

- **One codebase.** The LMS lives in this repository and reuses the existing components, data layer and sign-in. It's built as a second site and uploaded to the `learn` subdomain's folder on HostFast by the same GitHub workflow.
- **One sign-in across both sites.** The sign-in session is stored in a cookie shared by `thestembee.com` and `learn.thestembee.com`, so families don't log in twice.
- **Emails** reuse the existing `notify` function: admin when access is requested; parent when it's approved.
- **Honest limitation:** once a child with access opens a lesson, the YouTube link could be copied and shared. Unlisted videos stay out of search. If that ever matters, lessons can be switched to a private video host later without rebuilding anything.

## Build phases

Each phase ends with something usable, tested against a local database first, as with the main backend.

| Phase | What you get |
| --- | --- |
| 1. Foundations | New tables and security rules with tests; `learn.thestembee.com` live with shared sign-in and the "Who's learning?" picker |
| 2. Course builder and access | Admin screens to build courses (YouTube links, notes, worksheets) and approve access requests; families can request access |
| 3. Learning experience | My courses, Explore, course path, lesson player, progress and "Continue where you left off" |
| 4. Quizzes and projects | Quizzes marked by the database; project submissions and feedback |
| 5. Rewards | Stars, badges and printable certificates |
| 6. Parent insights | Progress view for parents and emails when courses are unlocked or completed |
| Later | AI learning buddy; private video hosting; Urdu interface |

## Decisions still needed

| # | Question | Suggested default |
| --- | --- | --- |
| 1 | The `learn` subdomain's folder on HostFast (cPanel → Domains → its "Document Root") | Ask HostFast support if cPanel logs you out |
| 2 | Payment instructions shown when a parent requests a course (bank or JazzCash details, amount) | You write them; editable in the admin console |
| 3 | Free preview lessons | First lesson of every course free for signed-in families |
| 4 | Who reviews projects | Admins, plus teachers you mark as reviewers for a course |
| 5 | Certificate wording and signature | "STEMbee certifies that [child] completed [course]", signed by you |
