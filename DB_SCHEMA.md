# Robot Motion - Database Schema Documentation

This document outlines the database schema for the Robot Motion application. The database is organized in the `robot_motion` schema.

## Tables

### 1. players

Stores player information and their points.

| Column               | Type         | Description                                                |
| -------------------- | ------------ | ---------------------------------------------------------- |
| id                   | UUID (PK)    | Unique identifier                                          |
| user_id              | INTEGER (FK) | Reference to users table in public schema                  |
| country_code         | CHAR(2) (FK) | Reference to `countries` table                             |
| level                | INTEGER      | Player's current level                                     |
| available_points     | INTEGER      | Points available for use                                   |
| pending_points       | INTEGER      | Points pending approval, added to available_points monthly |
| current_streak       | INTEGER      | Current consecutive days with approved submissions         |
| last_submission_date | DATE         | Last date with an approved submission                      |
| total_points         | INTEGER      | Total points earned                                        |
| created_at           | TIMESTAMP    | Record creation timestamp                                  |
| updated_at           | TIMESTAMP    | Record last update timestamp                               |
| deleted_at           | TIMESTAMP    | Soft delete timestamp                                      |

### 2. missions

Stores information about available missions.

| Column         | Type      | Description                                              |
| -------------- | --------- | -------------------------------------------------------- |
| id             | UUID (PK) | Unique identifier                                        |
| title          | STRING    | Mission title                                            |
| description    | TEXT      | Mission description                                      |
| frequency_type | STRING    | Mission frequency (`once`, `daily`, `weekly`, `monthly`) |
| start_date     | DATE      | Date when the mission becomes effective                  |
| end_date       | DATE      | Date when the mission expires (if any)                   |
| is_active      | BOOLEAN   | Whether the mission is active                            |
| is_spotlight   | BOOLEAN   | Whether the mission is featured                          |
| media_type     | STRING    | Type of media (video, audio)                             |
| priority       | INTEGER   | Display priority                                         |
| reward_points  | INTEGER   | Points awarded for completion                            |
| reset_time     | TIME      | Time of day when the mission resets                      |
| created_at     | TIMESTAMP | Record creation timestamp                                |
| updated_at     | TIMESTAMP | Record last update timestamp                             |
| deleted_at     | TIMESTAMP | Soft delete timestamp                                    |

### 3. mission_periods

Represents individual periods generated for recurring missions.

| Column      | Type      | Description                                |
| ----------- | --------- | ------------------------------------------ |
| id          | UUID (PK) | Unique identifier                          |
| mission_id  | UUID (FK) | Reference to `missions` table              |
| period_type | STRING    | Period type (`daily`, `weekly`, `monthly`) |
| start_at    | TIMESTAMP | Start timestamp of the period              |
| end_at      | TIMESTAMP | End timestamp of the period                |
| is_active   | BOOLEAN   | Whether this period is active              |
| created_at  | TIMESTAMP | Record creation timestamp                  |
| updated_at  | TIMESTAMP | Record last update timestamp               |
| deleted_at  | TIMESTAMP | Soft delete timestamp                      |

### 4. mission_submissions

Tracks player submissions for missions.

| Column         | Type         | Description                                                   |
| -------------- | ------------ | ------------------------------------------------------------- |
| id             | UUID (PK)    | Unique identifier                                             |
| mission_id     | UUID (FK)    | Reference to missions table                                   |
| period_id      | UUID (FK)    | Reference to mission_periods table                            |
| player_id      | UUID (FK)    | Reference to players table                                    |
| user_id        | INTEGER (FK) | Reference to users table in public schema                     |
| country_code   | CHAR(2) (FK) | Snapshot of user's country at submission time                 |
| media_url      | STRING       | URL to submitted media                                        |
| status         | STRING       | Submission status (submitted, processing, approved, rejected) |
| points_awarded | INTEGER      | Points awarded for this submission                            |
| processed_at   | TIMESTAMP    | When the submission was processed                             |
| note           | TEXT         | Additional notes                                              |
| created_at     | TIMESTAMP    | Record creation timestamp                                     |
| updated_at     | TIMESTAMP    | Record last update timestamp                                  |
| deleted_at     | TIMESTAMP    | Soft delete timestamp                                         |

### 5. user_media

Stores metadata about user-uploaded media files.

| Column        | Type      | Description                            |
| ------------- | --------- | -------------------------------------- |
| id            | UUID (PK) | Unique identifier                      |
| submission_id | UUID (FK) | Reference to mission_submissions table |
| file_type     | STRING    | Type of the media file                 |
| file_size     | INTEGER   | Size of the file in bytes              |
| duration      | FLOAT     | Duration in seconds (for video/audio)  |
| storage_path  | STRING    | Path to the stored file                |
| created_at    | TIMESTAMP | Record creation timestamp              |
| updated_at    | TIMESTAMP | Record last update timestamp           |
| deleted_at    | TIMESTAMP | Soft delete timestamp                  |

### 6. ai_evaluations

Stores AI evaluation results for mission submissions.

| Column        | Type      | Description                             |
| ------------- | --------- | --------------------------------------- |
| id            | UUID (PK) | Unique identifier                       |
| submission_id | UUID (FK) | Reference to mission_submissions table  |
| provider      | STRING    | AI service provider                     |
| request_id    | STRING    | External request ID from the AI service |
| result_json   | JSON      | Raw JSON response from AI service       |
| verdict       | STRING    | Final verdict from AI                   |
| confidence    | TEXT      | Confidence level of the evaluation      |
| started_at    | TIMESTAMP | When the evaluation started             |
| finished_at   | TIMESTAMP | When the evaluation completed           |
| created_at    | TIMESTAMP | Record creation timestamp               |
| updated_at    | TIMESTAMP | Record last update timestamp            |
| deleted_at    | TIMESTAMP | Soft delete timestamp                   |

### 7. reward_catalog

Stores available rewards that players can redeem with their points.

| Column                 | Type      | Description                                                |
| ---------------------- | --------- | ---------------------------------------------------------- |
| id                     | UUID (PK) | Unique identifier                                          |
| name                   | STRING    | Reward name                                                |
| description            | TEXT      | Reward description                                         |
| cost_points            | INTEGER   | Points required to claim                                   |
| stock                  | INTEGER   | Available quantity remaining                               |
| total_stock            | INTEGER   | Total quantity allocated                                   |
| type                   | STRING    | Reward type (subscription, gift card, raffle_entry, token) |
| is_active              | BOOLEAN   | Whether the reward is available                            |
| claim_limit_per_player | INTEGER   | Max claims allowed per player (NULL = unlimited)           |
| start_date             | TIMESTAMP | Optional availability start                                |
| end_date               | TIMESTAMP | Optional availability end                                  |
| image_url              | STRING    | URL for primary reward image                               |
| is_winner_drawn        | BOOLEAN   | TRUE if a raffle winner has been drawn for this reward     |
| created_at             | TIMESTAMP | Record creation timestamp                                  |
| updated_at             | TIMESTAMP | Record last update timestamp                               |
| deleted_at             | TIMESTAMP | Soft delete timestamp                                      |

### 8. reward_claims

Tracks reward claims by players.

| Column          | Type         | Description                                        |
| --------------- | ------------ | -------------------------------------------------- |
| id              | UUID (PK)    | Unique identifier                                  |
| reward_id       | UUID (FK)    | Reference to `reward_catalog` table                |
| user_id         | INTEGER (FK) | Reference to `users` table in `public` schema      |
| player_id       | UUID (FK)    | Optional reference to `players` table              |
| points_spent    | INTEGER      | Points spent to claim                              |
| status          | STRING       | Claim status (`pending`, `fulfilled`, `failed`, …) |
| fulfilled_at    | TIMESTAMP    | Timestamp when the claim was fulfilled             |
| fulfilled_value | TEXT         | Encrypted value returned to the player             |
| created_at      | TIMESTAMP    | Record creation timestamp                          |
| updated_at      | TIMESTAMP    | Record last update timestamp                       |
| deleted_at      | TIMESTAMP    | Soft delete timestamp                              |

### 9. reward_stock_codes

Stores unique stock codes linked to subscription and gift card rewards.

| Column     | Type      | Description                         |
| ---------- | --------- | ----------------------------------- |
| id         | UUID (PK) | Unique identifier                   |
| reward_id  | UUID (FK) | Reference to `reward_catalog` table |
| code_value | STRING    | Encrypted stock code value          |
| is_claimed | BOOLEAN   | TRUE if the code has been assigned  |
| claim_id   | UUID (FK) | Reference to `reward_claims` table  |
| created_at | TIMESTAMP | Record creation timestamp           |
| updated_at | TIMESTAMP | Record last update timestamp        |
| deleted_at | TIMESTAMP | Soft delete timestamp               |

### 10. reward_raffle_entries

Stores individual raffle entries generated from raffle reward claims.

| Column     | Type      | Description                                 |
| ---------- | --------- | ------------------------------------------- |
| id         | UUID (PK) | Unique identifier                           |
| reward_id  | UUID (FK) | Reference to `reward_catalog` table         |
| player_id  | UUID (FK) | Reference to `players` table                |
| claim_id   | UUID (FK) | Reference to `reward_claims` table          |
| is_winner  | BOOLEAN   | TRUE if this entry was selected as a winner |
| created_at | TIMESTAMP | Record creation timestamp                   |
| updated_at | TIMESTAMP | Record last update timestamp                |
| deleted_at | TIMESTAMP | Soft delete timestamp                       |

### 11. player_monthly_activity

Tracks player activity days to support efficient monthly analytics.

| Column        | Type      | Description                      |
| ------------- | --------- | -------------------------------- |
| id            | UUID (PK) | Unique identifier                |
| player_id     | UUID (FK) | Reference to `players` table     |
| activity_date | DATE      | Date with an approved submission |
| created_at    | TIMESTAMP | Record creation timestamp        |
| updated_at    | TIMESTAMP | Record last update timestamp     |

Unique constraints:

- (`player_id`, `activity_date`)

### 12. level_definitions

Stores configurable level metadata for players.

| Column               | Type          | Description                              |
| -------------------- | ------------- | ---------------------------------------- |
| level                | INTEGER (PK)  | Unique level identifier                  |
| name                 | STRING        | Level name                               |
| bonus_percentage     | DECIMAL(5, 2) | Bonus percentage applied at this level   |
| min_days_to_level_up | INTEGER       | Minimum active days required to level up |
| created_at           | TIMESTAMP     | Record creation timestamp                |
| updated_at           | TIMESTAMP     | Record last update timestamp             |
| deleted_at           | TIMESTAMP     | Soft delete timestamp                    |

### 13. countries

Stores supported countries for the platform.

| Column     | Type       | Description                     |
| ---------- | ---------- | ------------------------------- |
| code       | CHAR(2) PK | ISO 3166-1 alpha-2 country code |
| name       | STRING     | Country name                    |
| is_active  | BOOLEAN    | Whether the country is enabled  |
| created_at | TIMESTAMP  | Record creation timestamp       |
| updated_at | TIMESTAMP  | Record last update timestamp    |

### 14. mission_countries

Junction table mapping missions to supported countries.

| Column       | Type         | Description                    |
| ------------ | ------------ | ------------------------------ |
| mission_id   | UUID (PK,FK) | Reference to `missions` table  |
| country_code | CHAR(2) PK   | Reference to `countries` table |
| created_at   | TIMESTAMP    | Record creation timestamp      |
| updated_at   | TIMESTAMP    | Record last update timestamp   |

### 15. reward_countries

Junction table mapping rewards to supported countries.

| Column       | Type         | Description                         |
| ------------ | ------------ | ----------------------------------- |
| reward_id    | UUID (PK,FK) | Reference to `reward_catalog` table |
| country_code | CHAR(2) PK   | Reference to `countries` table      |
| created_at   | TIMESTAMP    | Record creation timestamp           |
| updated_at   | TIMESTAMP    | Record last update timestamp        |

## Schema Relationships

- `players` has many `mission_submissions` (one-to-many)
- `missions` has many `mission_periods` (one-to-many)
- `missions` has many `mission_submissions` (one-to-many)
- `mission_periods` has many `mission_submissions` (one-to-many)
- `mission_submissions` has many `user_media` (one-to-many)
- `mission_submissions` has many `ai_evaluations` (one-to-many)
- `reward_catalog` has many `reward_claims` (one-to-many)
- `players` has many `reward_claims` (one-to-many)
- `reward_catalog` has many `reward_stock_codes` (one-to-many)
- `reward_catalog` has many `reward_raffle_entries` (one-to-many)
- `reward_claims` has many `reward_raffle_entries` (one-to-many)
- `reward_stock_codes` references `reward_claims` (many-to-one)
- `players` has many `reward_raffle_entries` (one-to-many)
- `players` has many `player_monthly_activity` (one-to-many)
- `players` references `users` in public schema (many-to-one)
- `players` references `countries` (many-to-one)
- `countries` has many `mission_countries` (one-to-many)
- `missions` has many `mission_countries` (one-to-many)
- `countries` has many `reward_countries` (one-to-many)
- `reward_catalog` has many `reward_countries` (one-to-many)
- `mission_submissions` references `countries` (many-to-one)
