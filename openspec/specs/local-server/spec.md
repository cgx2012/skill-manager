# Local Server Specification

## Overview

本地 Web 服务架构规范，定义后端服务和前端构建的相关要求。

## ADDED Requirements

### Requirement: Local server can start successfully

The system SHALL provide a local web server that starts with a single command and serves both the frontend application and backend API endpoints.

#### Scenario: Server starts on default port
- **WHEN** user runs `npm run dev` command
- **THEN** the server starts and displays "Server running on http://localhost:3001"
- **AND** the frontend is accessible at http://localhost:5173

#### Scenario: Server handles graceful shutdown
- **WHEN** user presses Ctrl+C to stop the server
- **THEN** the server stops all connections gracefully
- **AND** displays "Server stopped"

### Requirement: CORS is properly configured

The system SHALL allow cross-origin requests from the frontend to the backend API.

#### Scenario: Frontend can call backend API
- **WHEN** frontend makes a fetch request to backend API
- **THEN** the request succeeds without CORS errors
- **AND** response includes proper CORS headers

### Requirement: API health check endpoint

The system SHALL provide a health check endpoint for monitoring service status.

#### Scenario: Health check returns ok status
- **WHEN** user sends GET request to /api/health
- **THEN** the response is `{ "status": "ok", "timestamp": "..." }`
