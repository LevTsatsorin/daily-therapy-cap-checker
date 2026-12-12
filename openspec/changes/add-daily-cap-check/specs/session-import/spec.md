## Purpose

Turn a schedule export into sessions the check can trust, and tell a non-engineer exactly which rows were left out and why, so that a broken file is never mistaken for a clean schedule.

## ADDED Requirements

### Requirement: Sample data on first open

The system SHALL show results for the provided four weeks of sessions when opened, with no file chosen and no sign-in. It SHALL label them as sample data and give the dates they cover, and SHALL present choosing a schedule file as the main action, saying that the file is a CSV export from the scheduling tool and naming the columns it needs. The column names MAY sit behind a control the scheduler opens. The label for the data shown (sample data, or the name of the chosen file) SHALL sit with the results and SHALL give the dates the sessions cover.

#### Scenario: First visit

- **WHEN** a scheduler opens the link for the first time
- **THEN** results for the sample are shown, labelled as sample data with the dates it covers, next to a prompt to check an upcoming schedule that says which file to choose and which columns it must have

### Requirement: Read a schedule export

The system SHALL accept a CSV file with the columns `session_id`, `date`, `client_id`, `plan`, `service`, `provider_id`, `provider_role`, `start_time`, `end_time`, `status`, in any column order, with or without quoted fields, and SHALL replace the current data with the file's sessions. Extra columns SHALL be ignored. Values SHALL be trimmed; `service` SHALL be matched ignoring case.

#### Scenario: Valid file

- **WHEN** a scheduler chooses a file with all ten columns
- **THEN** the results are recalculated from that file and the sample label is removed

#### Scenario: Missing column

- **WHEN** a scheduler chooses a file without the `plan` column
- **THEN** the previous results stay and a message names the missing column

### Requirement: Never drop a row silently

The system SHALL exclude a row from the check, and list it with its row number and a plain-language reason, when any of these is true: `date` is not `YYYY-MM-DD`; a time is not `H:MM` or `HH:MM` in 24-hour form; `end_time` is not later than `start_time`; `service` is not one of Direct therapy, Supervision, Group session, Parent training; `client_id` or `plan` is empty; `session_id` repeats an earlier row. When any row is excluded, the system SHALL show above the results how many rows were left out and that client-days over the cap may be missing. A line with no values (empty, or only commas and spaces) is not a row: it SHALL be skipped without a warning, and every other row SHALL keep its line number in the file.

#### Scenario: Blank lines in the file

- **WHEN** a file has an empty line between two rows and two more at the end
- **THEN** the blank lines are skipped without a warning, and a row left out after them is still listed with its line number in the file

#### Scenario: Bad row among good rows

- **WHEN** a file has 100 rows and one has `end_time` earlier than `start_time`
- **THEN** results are calculated from 99 rows, and a warning above the results says 1 row was left out, with its row number and reason

#### Scenario: Duplicate session

- **WHEN** two rows share a `session_id`
- **THEN** the first is used and the second is listed as left out

### Requirement: No all-clear from an unreadable file

The system SHALL show an error and no results when a file with all ten columns yields no usable session.

#### Scenario: Dates in another format

- **WHEN** every row has a date such as `11/2/2026`
- **THEN** an error says no sessions could be read and gives the expected date format, and the page does not say that nothing is over the cap

#### Scenario: Empty file

- **WHEN** a file has the ten column names and no sessions
- **THEN** an error says the file has no sessions

### Requirement: The file stays on the scheduler's computer

The system SHALL process the file in the browser and SHALL NOT send its contents to any server or store them after the page is closed.

#### Scenario: Choosing a file makes no network request

- **WHEN** a scheduler chooses a file
- **THEN** no network request is made
