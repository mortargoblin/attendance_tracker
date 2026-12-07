# REST API reference

Base URL: `http://localhost:3000`. All endpoints except register and login require
`Authorization: Bearer <token>` (the token is returned by login). Errors have the form
`{"error": "message"}` in English, and the client translates known messages. Tokens expire after 12
hours. The client sends the UI language as `Accept-Language`, but the server ignores it for now.

| Method | Path | Who |
| --- | --- | --- |
| GET | `/` | anyone (health check, answers `{"working": "well"}`) |
| GET | `/db_test` | anyone (database health check, answers `{"db_test": "ok"}`) |
| POST | `/api/auth/register` | anyone (body `name`, `email`, `password`, `role`: `student` or `teacher`) |
| POST | `/api/auth/login` | anyone |
| POST | `/api/auth/logout` | logged in |
| GET | `/api/students` | teacher. Optional `q` filters by name or email, and `limit` caps the result (up to the server's maximum) |
| GET | `/api/courses` | teacher, student |
| POST | `/api/courses` | teacher |
| GET | `/api/courses/{courseId}` | teacher of that course |
| GET | `/api/courses/{courseId}/attendance` | teacher of that course (every student), or a student enrolled in it (only their own row) |
| GET | `/api/courses/{courseId}/attendance/export` | teacher of that course (`.xlsx` download) |
| POST | `/api/courses/{courseId}/sessions` | teacher of that course (starts a session and returns its code) |
| GET | `/api/sessions/{sessionId}` | teacher of that course |
| POST | `/api/sessions/{sessionId}/end` | teacher of that course |
| POST | `/api/sessions/{sessionId}/students/{studentId}/present` | teacher of that course (manual mark) |
| POST | `/api/sessions/{sessionId}/students/{studentId}/status` | teacher of that course (correct a status in any session, including past ones) |
| POST | `/api/courses/{courseId}/attendance/confirm` | student enrolled in that course |

## Correcting a status

`POST /api/sessions/{sessionId}/students/{studentId}/status` takes
`{"status": "present" | "late" | "absent" | "excused"}` and answers `{"sessionId", "studentId", "status"}`.

- 400 for any other status
- 404 if the session is not in one of the teacher's courses, or the student is not actively enrolled
- 403 for students, 401 without a token

Switching between present and late keeps the original confirmation time. Any other change records the
time of the correction.

## Request and response shapes

The request and response bodies for every endpoint are documented in
[`client/js/api.js`](../client/js/api.js), the client's wrapper around this API. The end-to-end tests in
[`server/src/test/java/attendance_tracker/server/ApiTest.java`](../server/src/test/java/attendance_tracker/server/ApiTest.java)
exercise every endpoint over HTTP.
