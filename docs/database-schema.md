# Database schema

The schema matches the EXETATEST ERD. Models live in `src/models/`. Fresh databases
use `scripts/migrations/001-initial-schema.sql` (also applied by `npm run db:migrate`
after a reset).

## Tables

| ERD name | Table | Key fields |
| -------- | ----- | ---------- |
| USER | `users` | `id`, `email`, `country`, `province`, `avatar`, `role`, `section_id`, streaks, geo, timestamps |
| OPT | `opts` | `id`, `user_id`, `opt_number` (hashed OTP), `is_used`, `createdAt`, `expires_at` |
| SECTION | `sections` | `id` (serial int), `name` |
| ITEM | `items` | `id`, `year`, `category` (`cg`/`sc`/`co`/`la`), `section_id`, `is_all_sections` |
| COURSE | `courses` | `id`, `item_id`, `name`, `title`, `passage`, `author` |
| QUESTION | `question` | `id`, `course_id` (nullable for revision-only questions), `question`, `time_limit`, `createdAt` |
| RESPONSE | `responses` | `id`, `question_id`, `question`, `option_text`, `is_correct` |
| REVISION | `revisions` | `id`, `user_id`, `title`, `auto_scroll`, `public` |
| REVISION_QUESTION | `revision_questions` | `id`, `revision_id`, `question_id`, `question_order`, `time_limit` |
| GAME_SESSION | `game_sessions` | `id`, `revision_id`, `host_id`, `pin_code`, `status`, `current_question_index`, `started_at`, `ended_at` |
| GAME_PLAYER | `game_players` | `id`, `game_session_id`, `user_id`, `nickname`, `score`, `joined_at` |
| PLAYER_ANSWER | `player_answers` | `id`, `game_player_id`, `question_id`, `response_id`, `is_correct`, `time_taken_ms`, `answered_at` |

## Relationships

```
SECTION 1—* ITEM 1—* COURSE 1—* QUESTION 1—* RESPONSE
USER 1—* OPT
USER 1—* REVISION 1—* REVISION_QUESTION *—1 QUESTION
REVISION 1—* GAME_SESSION 1—* GAME_PLAYER 1—* PLAYER_ANSWER
```

Language items (`category = 'la'`) are always `is_all_sections = true` and are served for every section.

Section IDs are integers (`1` = LATIN – PHILO, formerly `"01"`).
Legacy padded string IDs in the API (`"02"`) are accepted by DTOs and normalized with `parseInt`.

If an existing database still has `varchar` section ids, run:

```bash
npm run db:migrate   # applies 002 + 003 on existing DBs
```
