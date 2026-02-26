# Skill Market API Specification

## Overview

Skill 市场 API 规范，定义市场搜索、热门排行、下载等功能。

## ADDED Requirements

### Requirement: Search skills from market

The system SHALL allow users to search for skills in the Skill marketplace.

#### Scenario: Search with keyword
- **WHEN** user sends GET request to `/api/market/search?q=react`
- **THEN** the system returns a list of matching skills from GitHub
- **AND** each result includes `name`, `description`, `stars`, and `downloads`

#### Scenario: Search with pagination
- **WHEN** user sends GET request to `/api/market/search?q=react&page=1&limit=20`
- **THEN** the system returns at most 20 results for page 1
- **AND** response includes total count

### Requirement: Get trending skills

The system SHALL return a list of popular/trending skills.

#### Scenario: Get trending list
- **WHEN** user sends GET request to `/api/market/trending`
- **THEN** the system returns skills sorted by stars
- **AND** response includes top 10 skills

### Requirement: Download skill to local library

The system SHALL prepare a skill for download from the market.

#### Scenario: Download skill info
- **WHEN** user sends POST request to `/api/market/download` with body `{ "skillId": "123456", "targetPath": "/path/to/library" }`
- **THEN** the system returns download information
- **AND** response includes `{ "success": true, "path": "...", "name": "..." }`

### Requirement: Get skill details

The system SHALL return detailed information about a specific skill.

#### Scenario: Get skill info
- **WHEN** user sends GET request to `/api/market/skill/123456`
- **THEN** the system returns detailed skill information
- **AND** response includes `name`, `description`, `author`, `stars`, `downloads`, `readme`

### Requirement: Browse by category

The system SHALL allow browsing skills by category.

#### Scenario: Get skills by category
- **WHEN** user sends GET request to `/api/market/category/frontend`
- **THEN** the system returns skills tagged with "frontend" topic

### Requirement: Get local library skills

The system SHALL return skills stored in the local library.

#### Scenario: List local skills
- **WHEN** user sends GET request to `/api/market/local`
- **THEN** the system returns skills from local library
- **AND** response includes skill name, path, and type (official/custom)
