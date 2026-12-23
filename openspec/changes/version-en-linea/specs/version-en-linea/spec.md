## ADDED Requirements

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
- **WHEN** the same IP sends a 21st solve within one hour
- **THEN** it gets 429 with status `LIMIT` and a Spanish message

### Requirement: Online web generates a timetable
The online web SHALL load the example and generate a timetable through the online API.

#### Scenario: Example school generates
- **WHEN** a coordinator opens school-scheduler.geosdata.com, loads the example and presses generate
- **THEN** a timetable without clashes appears

#### Scenario: Block validation reaches the online user
- **WHEN** the config of `config.big.json` is solved online
- **THEN** the answer is `INVALID` naming Mat-3 and Mat-4

### Requirement: Landing offers both forms
The landing SHALL offer the online form and the download, each with its own promise.

#### Scenario: Two paths on the landing
- **WHEN** a visitor opens the landing
- **THEN** it sees «Úsalo en línea» (sin instalar nada; los datos no se guardan en el servidor) and «Descárgalo» (sin internet; los datos no salen de tu equipo), and the download link still returns the .exe

### Requirement: The .exe is unchanged
The downloadable app SHALL keep its offline behaviour.

#### Scenario: Engine tests and local workspace still work
- **WHEN** `python -m pytest -q test_engine.py` runs and the exe's `app.py` serves `/api/workspace`
- **THEN** tests pass and `app.py` still saves the workspace locally
