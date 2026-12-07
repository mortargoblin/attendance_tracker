# Jenkins setup

The pipeline is defined in the root [`Jenkinsfile`](../Jenkinsfile) (declarative syntax).

## Stages

1. **Checkout**: pulls the latest commit.
2. **Build**: `mvnw clean compile` in `server/`.
3. **Unit Tests**: `mvnw test`. Results are published with the JUnit plugin.
4. **Code Coverage**: `mvnw verify` runs the JaCoCo `report` and `check` goals configured in
   `server/pom.xml`. The JaCoCo plugin's `jacoco` step records the trend graph and per-build report, and
   the HTML report is archived as a build artifact. The build fails if line or branch coverage drops
   below 75 %.
5. **SonarQube Analysis** (optional): runs SonarScanner with `sonar-project.properties`. If the
   SonarQube plugin, server or scanner is not configured, the stage is marked UNSTABLE and the build
   continues.
6. **Package**: builds the runnable fat jar and archives it.
7. **Docker Build**: builds the `attendance-tracker-server` image from `server/Dockerfile`, tagged with
   the build number and `latest`. The stage is skipped with a warning if the `docker` CLI is not on `PATH`.

The pipeline uses `isUnix()` to run `sh ./mvnw ...` on Linux/macOS agents and `bat mvnw.cmd ...` on
Windows agents. It uses the checked-in Maven Wrapper, so Maven does not have to be installed on the agent.

## Creating the job

1. Install the Jenkins plugins **Pipeline**, **Git**, **JUnit** and **JaCoCo**. For the optional
   analysis stage, also install **SonarQube Scanner**.
2. Under *Manage Jenkins → Tools*, configure a JDK named `jdk21` (Java 21) and a Maven installation named
   `maven3`, or edit the `tools {}` block in the `Jenkinsfile` to match your names. For SonarQube, add a
   SonarScanner installation named `SonarScanner` and, under *Manage Jenkins → System*, a SonarQube
   server named `SonarQube` with a token credential.
3. For the Docker Build stage, install Docker on the agent machine. If Jenkins runs as a Windows
   service, add `C:\Program Files\Docker\Docker\resources\bin` to the **system** `PATH` (not only the
   user `PATH`), or run the service as a user that has Docker Desktop, and restart the service.
4. Create a **Pipeline** job (or a **Multibranch Pipeline**), point it at this repository and choose
   *Pipeline script from SCM* with the `Jenkinsfile` at the repository root.

## Build triggers

**SCM polling (default).** The `Jenkinsfile` contains `pollSCM('H/2 * * * *')`: Jenkins checks the
repository every two minutes and builds only when there are new commits. This works for a Jenkins
running on a local machine with no public URL. The trigger takes effect after the first build, so run
*Build Now* once after creating the job.

**GitHub webhook (instant, needs a public Jenkins URL).**

1. Install the **GitHub** plugin and tick *GitHub hook trigger for GITScm polling* in the job.
2. Make Jenkins reachable from GitHub (a public server, or a tunnel such as `ngrok http 8080`).
3. In the GitHub repository, open *Settings → Webhooks → Add webhook* and set the payload URL to
   `http://<your-jenkins-url>/github-webhook/` (the trailing slash matters), content type
   `application/json`, and the *push* event.
4. Remove the `pollSCM` trigger so that each commit is not built twice.

## Checking locally

The pipeline runs the same commands you can run yourself:

```
cd server
./mvnw clean verify
```
