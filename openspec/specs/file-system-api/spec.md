# File System API Specification

## Overview

文件系统操作 API 规范，定义 Skills 的扫描、添加、移除等操作。

## ADDED Requirements

### Requirement: Scan project skills

The system SHALL scan a specified project directory and return all installed Skills for a given AI Agent type.

#### Scenario: Scan Claude Code skills
- **WHEN** user sends GET request to `/api/skills/scan` with query params `agentType=claude-code&projectPath=/path/to/project`
- **THEN** the system scans `.claude/skills/` directory
- **AND** returns an array of skill objects with `name`, `description`, and `path`

#### Scenario: Scan OpenCode skills
- **WHEN** user sends GET request to `/api/skills/scan` with query params `agentType=opencode&projectPath=/path/to/project`
- **THEN** the system scans `.opencode/skills/` directory
- **AND** returns an array of skill objects

### Requirement: Scan global skills

The system SHALL scan the global Skills directory for a given AI Agent type.

#### Scenario: Scan global skills
- **WHEN** user sends GET request to `/api/skills/global?agentType=claude-code`
- **THEN** the system scans the platform-specific global skills directory
- **AND** returns an array of skill objects

### Requirement: Add skill to project

The system SHALL add a selected skill to a specified project directory.

#### Scenario: Add skill via copy
- **WHEN** user sends POST request to `/api/skills/add` with body `{ "skillPath": "/path/to/skill", "projectPath": "/path/to/project", "agentType": "claude-code" }`
- **THEN** the system copies the skill directory to the project's skills folder
- **AND** returns `{ "success": true }`

#### Scenario: Add skill via symlink
- **WHEN** user sends POST request to `/api/skills/add` with body `{ "skillPath": "/path/to/skill", "projectPath": "/path/to/project", "agentType": "claude-code", "useSymlink": true }`
- **THEN** the system creates a symbolic link instead of copying
- **AND** returns `{ "success": true }`

### Requirement: Remove skill from project

The system SHALL remove a skill from a specified project directory.

#### Scenario: Remove skill
- **WHEN** user sends DELETE request to `/api/skills/remove` with body `{ "skillName": "my-skill", "projectPath": "/path/to/project", "agentType": "claude-code" }`
- **THEN** the system removes the skill directory or symlink from the project's skills folder
- **AND** returns `{ "success": true }`

### Requirement: Validate skill manifest

The system SHALL read and parse a skill's SKILL.md file to extract metadata.

#### Scenario: Parse valid manifest
- **WHEN** user sends GET request to `/api/skills/manifest?path=/path/to/skill`
- **THEN** the system reads SKILL.md and returns parsed metadata
- **AND** response includes `name`, `description`, and `version`

#### Scenario: Handle missing manifest
- **WHEN** user requests manifest for a skill without SKILL.md
- **THEN** the system returns default metadata with the folder name as skill name
