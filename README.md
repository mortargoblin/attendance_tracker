# Attendance Tracker

## 1. Project Title & Overview

**Attendance Tracker** is a web application for recording lecture attendance. Taking attendance on
paper is slow, the sheets get lost, and it is easy to sign for someone else. In Attendance Tracker the
teacher starts a session that shows a short-lived two-digit code, and students confirm their attendance
by entering it. **Target users** are teachers, who manage courses and attendance records, and students,
who confirm and follow their own attendance. The system is built with a **Java 21 / Javalin** REST API,
a **MariaDB** database and a **vanilla JavaScript + Tailwind CSS** single-page client. Delivery uses
**Maven, JUnit 5, JaCoCo, Jenkins, Docker and SonarQube**. The project ran for **8 sprints × 2 weeks
(16 weeks, August–December 2026)**.

| Area | Technology |
| --- | --- |
| Backend | Java 21, Javalin 6.7 (embedded Jetty), Jackson, bcrypt, FastExcel |
| Database | MariaDB 11 (`utf8mb4`), JDBC driver `mariadb-java-client` |
| Frontend | Vanilla JavaScript (ES modules, hash router), Tailwind CSS 4, `Intl` API |
| Testing | JUnit 5, H2 (in-memory, MariaDB mode), JaCoCo, Node.js test runner, ESLint 9 |
| CI/CD and quality | Jenkins, Docker and Docker Compose, SonarQube, PMD |

## 2. Product Vision

**Vision statement.** *Recording attendance should take seconds instead of minutes, be hard to fake,
and leave teachers with reliable, correctable records instead of paper sheets.*
The full vision is in [`Documents/productvision.docx`](Documents/productvision.docx).

**Main goals**

- Replace manual attendance sheets with a fast digital check-in during the lecture.
- Make attendance hard to fake by using a code that is shown only in class and expires.
- Give teachers statistics to spot absences, and the ability to correct records afterwards.
- Enforce role-based access: students see only their own data.
- Deliver through an automated build, test and container pipeline with at least 75 % test coverage.

**Key features**

- Registration and login for teachers and students (bcrypt-hashed passwords, bearer tokens).
- Course creation and student enrollment, with search for large courses.
- Attendance sessions with a two-digit code and a 15-minute countdown. The teacher sees confirmations
  live and can end the session early.
- Manual marking, and correction of any past status (present, late, absent or excused).
- Course attendance table with per-student totals and percentages, exportable to Excel (`.xlsx`).
- A student view of the student's own attendance per course.
- UI in six languages (English, Finnish, Farsi with right-to-left layout, Japanese, Russian and
  Mongolian), with multilingual data in the database.

**Definition of success.** The project is complete when every user story in the
[initial product backlog](Documents/InitialProductBacklog.docx) is implemented and passes its acceptance
criteria in the [acceptance test plan](docs/acceptance-test-plan.md), the automated tests pass with
line and branch coverage of at least 75 %, the SonarQube quality gate passes, and the whole system can
be started reproducibly with Docker by following this README.

## 3. Project Plan & Sprint Structure

**Methodology.** The team used **Scrum**. Each sprint started with planning, where the sprint goal was
set and tasks were divided between the three members. It ended with a sprint review report and a short
retrospective. The product and sprint backlogs were kept on a **Trello** board, and all code and
documentation were version-controlled in Git on GitHub. From Sprint 3 onwards, Jenkins built and tested
the backend on every commit.

**Sprint length.** 2 weeks. 8 sprints in total.

| Sprint | Theme | Goal |
| --- | --- | --- |
| 1 | Project planning & vision | Form the team, choose the topic and technologies, write the vision and plan, create the backlog |
| 2 | Requirements & database | Database schema, first backend and frontend, Maven project, unit tests and JaCoCo |
| 3 | UI implementation & CI | Course creation, attendance history and Excel export, Jenkins pipeline, first Docker image |
| 4 | Docker containerization | Containerized backend and database stack, student view of own attendance |
| 5 | UI localization | Externalize all UI text, six languages including RTL, language selection |
| 6 | Database localization & code review | Multilingual database, SonarQube review, refactoring, acceptance test plan, UML/ER diagrams |
| 7 | Quality assurance | Run the test plan, final unit tests, improve SonarQube results, edit past attendance, heuristic evaluation |
| 8 | Documentation & finalization | Final technical and user documentation, architecture diagram, final review |

## Sprint documentation

Each sprint below links to its planning and review documents. Where no separate planning document was
written, the sprint goal and task split are recorded at the start of the review report, and the task
breakdown was kept on the team's Trello board.

| Sprint | Planning | Review |
| --- | --- | --- |
| 1 | [Product vision](Documents/productvision.docx), [initial backlog](Documents/InitialProductBacklog.docx) | [Sprint 1 review](Documents/sprint1review.docx) |
| 2 | Goals in the review report | [Sprint 2 review](Documents/spint2review.pdf) |
| 3 | Goals in the review report | [Sprint 3 review](Documents/sprint3review.pdf) |
| 4 | Trello board | *No review report in the repository* |
| 5 | Goals in the review report | [Sprint 5 review](Documents/sprint5review.docx) |
| 6 | [Sprint 6 plan](Documents/Sprint6plan.docx) | [Sprint 6 report](docs/sprint6-report.md) |
| 7 | Summary in the review report | [Sprint 7 report](docs/sprint7-report.md) ([PDF](Documents/sprint7review.pdf)) |
| 8 | Trello board | *Added at the final review* |

### 4. Sprint 1 – Project Planning & Vision

- **Project plan summary:** the team was formed, the topic and name were chosen, and the technologies
  were selected (Java, Javalin and MariaDB, which the course supports). A GitHub repository and a Trello
  workspace were set up.
- **Backlog creation:** the [initial product backlog](Documents/InitialProductBacklog.docx) holds five
  teacher user stories: secure login, digital attendance marking, editing past attendance, attendance
  statistics, and course and student management.
- **Vision validation:** the [product vision](Documents/productvision.docx) defines the users (teachers
  and students), the problem (slow, error-prone paper attendance that is hard to correct) and the value.
  A first [use case diagram](Documents/k%C3%A4ytt%C3%B6tapauskaavio.png) checked that the vision covered both roles.
- **Risk and scope definition:** the review noted that the vision needed to be sharpened and that
  planning was the hardest part. Scope was limited to teachers and students. An `ADMIN` role exists in
  the schema but is reserved for future use and has no UI.
- **Documents:** [Sprint 1 review](Documents/sprint1review.docx).

### 5. Sprint 2 – Requirements & Database

- **Functional requirements summary:** users register and log in with a role. Teachers create courses,
  enroll students and start attendance sessions. Students confirm attendance with the session code. The
  requirements are listed as user stories (T1–T6, S1–S2) in the
  [acceptance test plan](docs/acceptance-test-plan.md#3-requirements-under-test).
- **Use case diagram:** [docs/diagrams/use-case-diagram.png](docs/diagrams/use-case-diagram.png)
- **ER diagram:** [docs/diagrams/er-diagram.png](docs/diagrams/er-diagram.png)
- **Database technology:** MariaDB 11, accessed through JDBC with a connection pool
  (`MariaDbPoolDataSource`). Configuration comes from the `DB_URL`, `DB_USER` and `DB_PASSWORD`
  environment variables.
- **Database implementation overview:** [`attendance_tracker_v2.sql`](attendance_tracker_v2.sql) creates
  `users` (role STUDENT/TEACHER/ADMIN), `courses` (one teacher per course), `sessions` (numbered per
  course, unique on course and sequence number), `enrollments` (users N–M courses) and `attendances`
  (users N–M sessions, status PRESENT/LATE/ABSENT/EXCUSED). Foreign keys, unique keys and `CHECK`
  constraints enforce integrity in the database itself. The reporting view `v_attendance_summary` gives
  per-student totals, but the application does not use it. The API computes the totals itself and
  counts only present and late as attended, while the view also counts excused.
- **Unit testing strategy and tools:** JUnit 5 tests in `server/src/test/`. The database is an
  in-memory **H2** instance in MariaDB mode, so tests need no running database. Handlers get their
  connections through a `ConnectionSource` interface and the time through an injected `java.time.Clock`,
  so tests can swap in H2, a fake connection or a controllable clock. **JaCoCo** measures coverage.
- **Documents:** [Sprint 2 review](Documents/spint2review.pdf).

### 6. Sprint 3 – UI Implementation & CI

- **UI framework and design approach:** a dependency-free single-page application in vanilla
  JavaScript (ES modules) styled with **Tailwind CSS 4**. `router.js` maps hash routes to page modules and
  guards each route by role, `store.js` keeps the session token, and `api.js` wraps every backend call.
- **Screens implemented:** login, registration, teacher dashboard (courses and enrollment), teacher
  session (live code, countdown and roster), teacher attendance table with Excel export, student
  dashboard, and code confirmation. The student's own attendance view followed in Sprint 4. See the
  [screenshots](docs/screenshots/).
- **Code coverage goals and tools:** JaCoCo with a build-breaking minimum of **75 % line and 75 %
  branch coverage**, configured in [`server/pom.xml`](server/pom.xml).
- **Jenkins pipeline** ([`Jenkinsfile`](Jenkinsfile), polls GitHub every two minutes):
  - **Build:** `mvnw clean compile` in `server/` with the Maven Wrapper. It works on Linux and Windows
    agents.
  - **Test:** `mvnw test`. JUnit results are published for every build.
  - **Coverage:** `mvnw verify` runs the JaCoCo report and threshold check. The trend is recorded with
    the JaCoCo plugin and the HTML report is archived.
  - Later stages package the jar, run SonarQube (added in Sprint 6) and build the Docker image. Setup
    instructions: [docs/jenkins-setup.md](docs/jenkins-setup.md).
- **Documents:** [Sprint 3 review](Documents/sprint3review.pdf).

### 7. Sprint 4 – Docker Containerization

- **Purpose of Docker:** to give every developer, the Jenkins agent and the testers the same runtime and
  database with one command, with no local installation of Java or MariaDB.
- **Services containerized:** the backend (`server`) and the database (`db`, MariaDB 11). The static
  frontend is served with `npx serve` and is not containerized.
- **Dockerfile and compose overview:**
  - [`server/Dockerfile`](server/Dockerfile) is a multi-stage build: a Maven + JDK 21 stage caches
    dependencies and builds the fat jar, and a slim `eclipse-temurin:21-jre-alpine` stage runs it as a
    non-root user on port 3000.
  - [`docker-compose.yml`](docker-compose.yml) starts MariaDB with `utf8mb4` defaults and a health check.
    It loads the schema, localization and demo data scripts on the first start, and starts the backend
    once the database is healthy. Ports: backend `3000`, database `3307` on the host.
  - [`server/Makefile`](server/Makefile) wraps the common commands (`make up`, `make down`, `make logs`,
    `make docker-build`).
- **Use in development and testing:** developers run `docker compose up -d --build` to get a seeded
  database and backend, and `docker compose down -v` to reset to a clean state. The acceptance tests use
  the same stack as their test environment, and Jenkins builds the image in its Docker Build stage.
- The first Dockerfile and compose stack were added at the end of Sprint 3 together with Jenkins. In
  Sprint 4 the team also added the student's own attendance view (`GET /api/courses/{id}/attendance`
  returns only the student's own row).
- **Documents:** planned on the Trello board. No separate review report is in the repository.

### 8. Sprint 5 – UI Localization & Kubernetes

- **Supported UI languages:** English (default and fallback), Finnish, Farsi (right-to-left, Persian
  digits, Solar Hijri calendar), Japanese, Russian and Mongolian.
- **Localization approach:** all static text was externalized into one JSON resource file per language
  in [`client/locales/`](client/locales/). A small `t()` lookup in `client/js/i18n.js` handles placeholders
  and plural forms with `Intl.PluralRules`, and dates and numbers are formatted with `Intl`. The language
  selector in the header switches the language without a reload and remembers the choice. Details:
  [client/LOCALIZATION.md](client/LOCALIZATION.md).
- **Kubernetes:** not applied. The system runs as a single backend and database, so the Docker Compose
  stack was enough for development and testing.
- **Documents:** [Sprint 5 review](Documents/sprint5review.docx), which also contains the sprint goals.

### 9. Sprint 6 – Database Localization

- **Language-specific data handling:** language-neutral data (ENUM codes, dates, numbers) is stored
  once. Human-readable text is translated in separate tables keyed by entity and language code:
  `languages`, `course_translations`, `session_translations` and `enum_translations`. The views
  `v_courses_i18n`, `v_sessions_i18n` and `v_attendance_i18n` return each row in every language and fall
  back to the original text. Each language stores its text direction and the collation that sorts it
  correctly. The client sends the UI language as `Accept-Language` with every request, but the backend
  does not read it yet and its queries still use the base tables. Course names and other user-entered
  text are therefore shown as typed; switching the API to the localized views is an open backlog item.
- **Migration and schema changes:** [`database_localization.sql`](database_localization.sql) is an
  additive migration. It leaves the existing tables and backend queries unchanged, and it is loaded
  automatically by Docker Compose. The database uses `utf8mb4` at every layer.
- **Validation approach:** [`docs/database-localization-validation.sql`](docs/database-localization-validation.sql)
  runs 12 checks covering charsets, multi-byte and 4-byte round trips, retrieval and fallback in every
  language, label completeness, non-Latin search and per-locale sorting. All checks pass. An end-to-end
  run in five languages confirmed that every script is stored and displayed correctly.
- The sprint also included a SonarQube code review, client refactoring, the acceptance test plan and the
  UML/ER diagrams in [`docs/diagrams/`](docs/diagrams/).
- **Documents:** [Sprint 6 plan](Documents/Sprint6plan.docx), [Sprint 6 report](docs/sprint6-report.md),
  [database localization report](docs/database-localization.md).

### 10. Sprint 7 – Quality Assurance

- **SonarQube usage and metrics:** SonarQube Community Build runs locally in Docker
  ([`docker-compose.sonar.yml`](docker-compose.sonar.yml)) and as an optional Jenkins stage, configured by
  [`sonar-project.properties`](sonar-project.properties). The final analysis (29 Nov 2026) shows:
  quality gate **passed**, about 2,200 lines of code, **81.0 % coverage**, **0.0 % duplication**,
  security A (0 issues), maintainability A (0 issues), reliability C (4 open issues) and 0 security
  hotspots. Full report with metrics and charts: [docs/code-review/README.md](docs/code-review/README.md).
  Before and after screenshots: [docs/code-review/img-sampo/](docs/code-review/img-sampo/).
- **Code quality goals:** pass the *Sonar way* quality gate, keep duplication under 3 %, keep cyclomatic
  complexity at 10 or less and cognitive complexity at 15 or less per method, and keep coverage of at
  least 75 %. In the client, ESLint reports functions over complexity 10, 80 lines or nesting depth 3
  as warnings. These warnings do not fail the lint run.
- **JMeter test scenarios:** not executed. Five performance test cases (AT-P-01 to AT-P-05, for example
  30 students confirming at once with a p95 response below 500 ms) are specified in the acceptance test
  plan, which names JMeter or k6 as the tool.
- **Functional and non-functional testing:** the team went through the
  [acceptance test plan](docs/acceptance-test-plan.md), which has 32 functional, 8 usability, 5
  performance and 8 reliability test cases with a coverage matrix. They added unit tests for new code,
  caught unhandled promises, implemented the missing *edit past attendance* feature, and did a heuristic
  usability evaluation.
- **Documents:** [Sprint 7 report](docs/sprint7-report.md), [refactoring notes](docs/code-review/img-sampo/refactoring-report.md).

### 11. Sprint 8 – Documentation & Finalization

- **Technical documentation:** this README, the [diagrams](docs/diagrams/) (PlantUML sources with PNG
  and SVG exports), the [database localization report](docs/database-localization.md), the
  [UI localization guide](client/LOCALIZATION.md), the [code review report](docs/code-review/README.md)
  and the [Jenkins setup guide](docs/jenkins-setup.md).
- **User documentation:**
  - *Teacher:* register or log in, create a course and enroll students, then press *Start attendance session*. Show
    the two-digit code to the class while the roster fills in. Open the course's attendance table to see
    totals, select any cell to correct a status, and export the table to Excel.
  - *Student:* log in, press *Enter code* on the course, and type the code shown in class before the countdown ends.
    The course page shows the student's own attendance history.
  - The language can be changed at any time from the selector in the header.
- **API documentation:** [docs/api.md](docs/api.md) lists every REST endpoint, who may call it, and the
  error behavior.
- **Final system architecture diagram:**
  [component and deployment diagram](docs/diagrams/component-diagram.png). The browser client talks
  HTTP/JSON to the Javalin REST API (`AuthApi`, `CourseApi`, `SessionApi`, `AttendanceApi`), which uses
  JDBC to reach MariaDB. See also the [class diagram](docs/diagrams/class-diagram.png) and the
  [sequence diagram for confirming attendance](docs/diagrams/sequence-confirm-attendance.png).
- **Documents:** the planning and the final review are added at the final sprint review.

## 12. How to Run the Project

### Prerequisites

- Docker with Docker Compose (recommended), or JDK 21+ and MariaDB 11 for a run without Docker.
- Node.js 20.11 or newer (the client tests use the built-in `lcov` test reporter) to serve the frontend
  and run the client tests.
- Git.

### Environment setup

```
git clone https://github.com/mortargoblin/attendance_tracker.git
cd attendance_tracker
```

The backend reads these environment variables. Docker Compose sets them for you.

| Variable | Default | Purpose |
| --- | --- | --- |
| `DB_URL` | `jdbc:mariadb://localhost:3306/attendance_tracker` | JDBC URL of the database |
| `DB_USER`, `DB_PASSWORD` | `root` / `root` | Database credentials |
| `PORT` | `3000` | Backend HTTP port |
| `CORS_ORIGINS` | `http://127.0.0.1:1337,http://localhost:1337` | Allowed frontend origins |

### Docker commands

```
docker compose up -d --build      # MariaDB (host port 3307) + backend (port 3000)
cd client && npm run serve        # frontend on http://127.0.0.1:1337
docker compose down               # stop (add -v to reset the database)
```

The database is seeded on the first start only. Run `docker compose down -v` to reload the seed data.

**Without Docker:** load `attendance_tracker_v2.sql`, `database_localization.sql` and `demo_data.sql`
into MariaDB, then run `./mvnw package` and `java -jar target/attendance-tracker-server.jar` in `server/`,
and serve the client as above. On Windows, `start.bat` builds and starts the backend and frontend in
one step.

### Accessing the application

Open **http://127.0.0.1:1337**. The API is at http://localhost:3000. The demo data provides these
accounts, all with the password `password123`:

- Teacher: `teacher@example.com`
- Students: `<firstname>.<lastname>@example.com`, for example `aino.virtanen@example.com`

## 13. Testing Instructions

### Unit tests

```
cd server && ./mvnw clean verify   # backend: JUnit 5 unit and API tests + JaCoCo check (no database needed)
cd client && npm test              # frontend: Node test runner (i18n, locale files, routing, UI logic)
cd client && npm run lint          # ESLint
```

The backend suite starts the real Javalin server against in-memory H2 and calls it over HTTP. It covers
authentication, courses, sessions, attendance reports, Excel export, corrections, CORS and security
headers. The build fails if line or branch coverage falls below 75 %.

### Test coverage

- Backend HTML report: `server/target/site/jacoco/index.html`, generated by `./mvnw verify`. Jenkins
  also shows the coverage trend and archives the report for each build.
- Client LCOV report: `client/coverage/lcov.info`, generated by `npm test`.
- Combined coverage in SonarQube: run `npm run test:sonar` in `client/` (it rewrites the LCOV paths the
  way SonarQube expects) and `./mvnw verify` in `server/`. Then start
  `docker compose -f docker-compose.sonar.yml up -d`, open http://localhost:9000, and follow
  [docs/code-review/README.md](docs/code-review/README.md#8-reproducing-the-analysis). The Jenkins
  SonarQube stage does not run the client tests, so its analysis has backend coverage only.

### Performance testing

No automated performance tests were run. The planned scenarios and their pass criteria are in
section 6.3 of the [acceptance test plan](docs/acceptance-test-plan.md#63-performance-and-reliability-tests).

## 14. Repository Structure

| Path | Contents |
| --- | --- |
| [`/client`](client/) | Frontend SPA: `js/` (router, API client, i18n, pages), `locales/` (translation files), `test/` (unit tests), Tailwind sources |
| [`/server`](server/) | Backend Maven project: `src/main/java` (REST API), `src/test` (JUnit tests and H2 schema), `Dockerfile`, `Makefile`, PMD config |
| [`/docs`](docs/) | Technical documentation: `diagrams/`, `code-review/` (SonarQube report and data), `screenshots/`, sprint 6–7 reports, acceptance test plan, database localization, API and Jenkins guides |
| [`/Documents`](Documents/) | Project management documents: product vision, initial backlog, sprint plans and reviews, Finnish-language use case, class and package diagrams |
| `/*.sql` | Database scripts: `attendance_tracker_v2.sql` (schema), `database_localization.sql` (localization migration), `demo_data.sql` (demo users). `attendance_tracker.sql` is the first version, kept for history |
| `docker-compose.yml`, `docker-compose.sonar.yml` | Application stack (MariaDB + backend) and local SonarQube server |
| `Jenkinsfile` | CI pipeline: build, test, coverage, SonarQube, package, Docker image |
| `sonar-project.properties` | SonarScanner configuration |
| `start.bat` | Windows one-step local start without Docker |

There is no `/k8s` directory, because Kubernetes was not used.

## 15. Authors

**Team 5**

| Name | Role and main responsibilities |
| --- | --- |
| **Tom Laukkanen** | Backend developer: REST API and endpoints, UI localization (Sprint 5), SonarQube analysis, heuristic evaluation |
| **Sampo Westman** | Project management and DevOps: Jenkins CI integration, localization overview, SonarQube fixes and refactoring, edit-attendance feature and its tests |
| **Aaro Saarinen** | Frontend developer and QA: client UI, code clean-up, acceptance test plan, database localization, architecture diagrams, user stories |

Course:*Ohjelmistotuotantoprojekti 2 TX00EY30-3012*, Autumn 2026

## License

See [LICENSE](LICENSE).
