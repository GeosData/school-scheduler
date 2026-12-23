# version-en-linea Specification

## Purpose

TBD - created by archiving change version-en-linea. Update Purpose after archive.

## Requirements

### Requirement: Online service has no shared workspace
The online API SHALL NOT store or return any school data between requests.

#### Scenario: Workspace endpoints are gone online
- **WHEN** a client calls `GET /api/workspace` or `PUT /api/workspace` on the online API
- **THEN** it gets 404

#### Scenario: Online web keeps the work in the browser
- **WHEN** a coordinator edits teachers in the online web and reloads the page
- **THEN** the teachers are still there, and no request to `/api/workspace` was made

### Requirement: Online solve is bounded
The online API SHALL cap each solve and the solves per IP.

#### Scenario: Time limit is clamped
- **WHEN** `POST /api/solve` sends `_timeLimit: 600`
- **THEN** the solver runs with 60 s at most

#### Scenario: Per-IP hourly limit
- **WHEN** the same IP keeps solving within one hour
- **THEN** by its 61st solve at most (30 per instance, at most 2 instances, counted by the client IP Cloud Run appends, so a forged `X-Forwarded-For` does not reset it) it gets 429 with status `LIMIT` and a Spanish message, and the online web shows that message without opening an empty timetable

### Requirement: Online web generates a timetable
The online web SHALL load the example and generate a timetable through the online API.

#### Scenario: Example school generates
- **WHEN** a coordinator opens school-scheduler.geosdata.com, loads the example and presses generate
- **THEN** a timetable without clashes appears

#### Scenario: Block validation reaches the online user
- **WHEN** a config where a teacher's double blocks do not fit between breaks is solved online
- **THEN** the answer is `INVALID` naming that teacher

### Requirement: Landing offers both forms
The landing SHALL offer the online form and the download, each with its own promise.

#### Scenario: Two paths on the landing
- **WHEN** a visitor opens the landing
- **THEN** it sees «Úsalo en línea» and «Descárgalo gratis», the FAQ explains what each form does with the data, and the download link still returns the .exe

### Requirement: The .exe is unchanged
The downloadable app SHALL keep its offline behaviour.

#### Scenario: Engine tests and local workspace still work
- **WHEN** `python -m pytest -q test_engine.py` runs and the exe's `app.py` serves `/api/workspace`
- **THEN** tests pass and `app.py` still saves the workspace locally

### Requirement: Online texts tell the truth
The online web SHALL NOT claim to work without internet.

#### Scenario: Online welcome text
- **WHEN** a coordinator opens the online web for the first time
- **THEN** the welcome says it works in the browser without installing and that the work is saved in this browser, and nowhere says «sin internet»

#### Scenario: Online app points to the download
- **WHEN** a coordinator uses the online web
- **THEN** the side menu offers the Windows download for schools without connection, linking to horarios-escolares.geosdata.com/descargar; the exe does not show that link

#### Scenario: Generate says it needs internet
- **WHEN** the online web shows the Generar screen
- **THEN** it says that generating needs internet and that the school data goes to the server only to build the timetable and is not stored there; the exe does not say it

#### Scenario: Example loads without the server
- **WHEN** the online web opens and the API is unreachable
- **THEN** the example school still loads and edits are still saved in the browser
