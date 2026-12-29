# Crucible Frontend Specification

**Version:** 0.1  
**Project:** Crucible  
**Purpose:** Master implementation instructions for the AI coding agent.

---

## 1. Project Overview

Crucible is a competitive programming platform inspired by LeetCode.

Users can:
- Register and log in.
- Browse published coding problems.
- View problem descriptions, constraints and examples.
- Write and submit solutions in multiple programming languages.
- Receive results from an asynchronous code judging system.
- View submission history.
- View their profiles and coding statistics.
- Create their own problems.

Administrators can:
- Publish and unpublish problems.
- Manage platform content.
- Manage test cases.

The backend is already implemented. The frontend must integrate with the existing backend rather than redesigning its API.

## 2. Technology Stack

Use:

- React
- Vite
- JavaScript (not TypeScript for now)
- React Router for routing
- Axios for HTTP requests
- Tailwind CSS for styling
- Monaco Editor for the coding interface

Use functional components and React hooks.

Do not introduce unnecessary libraries when existing functionality can be implemented simply.

## 3. Repository Rules

Before implementing anything:

1. Inspect the existing repository structure.
2. Locate the backend and understand its route definitions.
3. Inspect controllers and models when necessary to understand request and response formats.
4. Identify the backend's current authentication mechanism.
5. Identify the actual API response structures.

Create the frontend in a separate `client` directory.

Do not modify backend files unless explicitly requested.

Do not invent backend endpoints, request fields, response fields or authentication behaviour.

If an API detail is unclear, inspect the backend implementation before proceeding.

## 4. Design Direction

Create a modern, professional competitive programming platform.

### Visual identity

- Dark-first interface.
- Minimal and clean design.
- Strong visual hierarchy.
- Consistent spacing and typography.
- Subtle borders and restrained accent colours.
- Responsive layouts.
- Avoid excessive gradients, animations and decorative elements.

The platform should feel like a real developer product, not a generic AI-generated dashboard template.

### General UI requirements

- Consistent navigation across pages.
- Reusable buttons, inputs, cards and modals.
- Loading states for asynchronous operations.
- Empty states when there is no data.
- Clear error messages.
- Confirmation before destructive actions.
- Accessible labels and keyboard navigation.

## 5. Pages and Features

### 5.1 Landing Page

Create a landing page introducing Crucible.

Include:
- Crucible branding.
- Navigation.
- Short platform description.
- Call to action for browsing problems.
- Registration and login links.
- A clean, professional hero section.

### 5.2 Authentication

Implement:
- Registration page.
- Login page.
- Logout functionality.

Use the existing backend authentication system.

Handle invalid credentials, validation errors and duplicate accounts.

Do not expose password hashes or sensitive user information.

### 5.3 Problem List

Display published problems.

Include:
- Problem title.
- Difficulty.
- Available tags.
- Search.
- Difficulty filtering.
- Pagination if supported by the backend.

Each problem should link to its problem details page.

### 5.4 Problem Details and Code Editor

This is one of the most important pages.

Use a split layout:

**Left panel:**
- Problem title.
- Difficulty.
- Problem statement.
- Constraints.
- Examples.

**Right panel:**
- Monaco code editor.
- Language selector.
- Submit button.
- Submission result panel.

Supported languages:
- C++
- Java
- Python
- JavaScript

The editor should support appropriate syntax highlighting.

Users should be able to write code and submit it through the existing backend.

### 5.5 Submission Results

Submissions are processed asynchronously.

The frontend must correctly represent these states:

- Pending
- Running
- Accepted
- Wrong Answer
- Runtime Error
- Compilation Error
- Time Limit Exceeded
- Memory Limit Exceeded
- Internal Error
- Output Limit Exceeded

After submitting code:

1. Display a pending state.
2. Retrieve the submission status using the existing submission endpoint.
3. Poll at a reasonable interval while the submission is Pending or Running.
4. Stop polling when a terminal result is received.
5. Display the final verdict and available details.

Do not repeatedly create new submissions while checking the status of an existing one.

### 5.6 Submission History

Display the authenticated user's submission history.

Include:
- Problem.
- Language.
- Verdict.
- Runtime.
- Submission date.

Support pagination and sorting using the existing backend capabilities.

Allow users to open individual submission details.

### 5.7 User Profile

Display:
- Username.
- Account creation date.
- Coding statistics.
- Problems solved.
- Acceptance rate.
- Difficulty-based statistics.

Use the existing profile and statistics endpoints.

### 5.8 Problem Creation

Authenticated users should be able to create problems.

Include fields for:
- Title.
- Difficulty.
- Statement.
- Constraints.
- Examples.
- Tags.

Follow the backend validation requirements.

### 5.9 Admin Interface

Administrators should have access to administrative functionality.

Include:
- Problem management.
- Publish and unpublish actions.
- Test-case creation.
- Test-case management.

Do not expose administrative functionality to ordinary users.

The backend remains responsible for enforcing authorization.

## 6. API Integration

Use a central Axios instance.

Configure the backend base URL through an environment variable:

`VITE_API_URL`

Create a structured API layer rather than putting Axios requests directly into every component.

Suggested organization:

- `services/api.js`
- `services/authService.js`
- `services/problemService.js`
- `services/submissionService.js`
- `services/userService.js`

Verify every endpoint against the backend before implementation.

Known backend routes include:

- `POST /api/users`
- `POST /api/login`
- `GET /api/problems`
- `GET /api/problems/:slug`
- `POST /api/problems`
- `PATCH /api/problems/:slug`
- `DELETE /api/problems/:slug`
- `PATCH /api/problems/:slug/publish`
- `PATCH /api/problems/:slug/unpublish`
- `POST /api/problems/:slug/submit`
- `POST /api/problems/:problemId/testcases`
- `GET /api/problems/:problemId/testcases`
- `PATCH /api/testcases/:id`
- `DELETE /api/testcases/:id`

Inspect the backend for the remaining submission, profile and statistics routes.

## 7. Authentication and Authorization

Implement a centralized authentication context or equivalent state-management solution.

The frontend must:
- Maintain the authenticated user's session.
- Attach the JWT to authenticated API requests.
- Handle expired or invalid tokens.
- Protect authenticated routes.
- Restrict admin interfaces based on the authenticated user's role.

Inspect the backend's actual JWT response format before implementing token handling.

Do not assume that hiding an admin button is sufficient authorization.

## 8. Code Quality

- Keep components reasonably small.
- Avoid massive single-file implementations.
- Separate API communication from UI components.
- Use reusable components.
- Avoid duplicated business logic.
- Handle loading, error and empty states.
- Use meaningful variable and component names.
- Avoid unnecessary abstractions.
- Do not leave placeholder functionality presented as complete functionality.

## 9. Implementation Workflow

Implement the frontend in milestones.

Do not generate the entire application in one attempt.

Suggested order:

1. Project setup and design system.
2. Routing and shared layout.
3. Authentication.
4. Problem list.
5. Problem details and Monaco editor.
6. Submission and verdict polling.
7. Submission history.
8. User profiles and statistics.
9. Problem creation.
10. Admin functionality.
11. Responsive refinement and integration testing.

After each milestone:
- Run the application.
- Check for compilation errors.
- Test the implemented functionality.
- Report files created or modified.
- Report any assumptions or unresolved backend dependencies.

Do not silently move on when a milestone is broken.

## 10. Important Constraints

The backend is the source of truth.

Do not:
- Rewrite backend architecture.
- Change API contracts for frontend convenience.
- Invent endpoints.
- Hardcode fake user or problem data in completed features.
- Implement fake submission results.
- Bypass backend authorization.
- Store sensitive information unnecessarily.
- Introduce TypeScript during this phase.

The objective is a functional, polished frontend integrated with the existing Crucible backend.

**Prioritize correctness, maintainability and integration over unnecessary visual complexity.**