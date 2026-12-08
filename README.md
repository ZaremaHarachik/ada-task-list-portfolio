# Full-Stack Task Management Application

A full-stack task management application with a React frontend, a Flask REST API, and a PostgreSQL database.

**Project context:** Ada Developers Academy team project. I independently developed the backend and collaborated with the team on the frontend.

## Live Demo

[View the original team deployment](https://zaremakharachyk.github.io/ada-task-list-portfolio/)

## Repositories

- [Personal portfolio repository](https://github.com/ZaremaHarachik/ada-task-list-portfolio)
- [Original Ada frontend team repository](https://github.com/optimisty9910/task-list-front-end)
- [My backend repository](https://github.com/ZaremaHarachik/task-list-api)

## Features

- Create new tasks
- Edit task titles and descriptions
- Mark tasks as complete or incomplete
- Select and delete multiple tasks
- Persist task data through a REST API
- Store task information in PostgreSQL

## Technology Stack

### Backend — Individual Development

- Python
- Flask
- SQLAlchemy
- PostgreSQL
- REST API
- Pytest

### Frontend — Team Collaboration

- React
- JavaScript
- Axios
- Vite
- CSS
- React Testing Library

## Application Architecture

The application follows a client-server architecture:

1. React renders the user interface and manages application state.
2. Axios sends HTTP requests to the Flask API.
3. Flask handles API requests and database operations.
4. SQLAlchemy communicates with PostgreSQL.
5. The API returns task data to the frontend.

## My Individual Contributions

### Backend Development

- Independently developed the backend REST API using Python and Flask.
- Implemented task management endpoints for creating, retrieving, updating, and deleting tasks.
- Integrated SQLAlchemy with PostgreSQL for persistent data storage.
- Implemented task completion and incomplete-task workflows.
- Worked with API testing and backend application structure.

### Frontend Team Contributions

- Collaborated on React components, props, state management, and event handling.
- Updated React Task component tests.
- Fixed frontend CSS and styling issues.
- Contributed to frontend organization and API integration.
- Participated in Git branching, pull requests, and code review.

## Running the Frontend Locally

Install dependencies:

```bash
npm install
```

Configure the API URL using the `VITE_API_BASE_URL` environment variable.

Start the development server:

```bash
npm run dev
```

The Flask backend and PostgreSQL database must also be configured and running.

## Project Background

The frontend was developed collaboratively as part of the Ada Developers Academy curriculum, focusing on React state management, component communication, event handling, API integration, and controlled forms.

The backend was independently developed by me as a separate part of the full-stack application.

This repository presents the frontend as part of my portfolio while preserving the original team-project attribution.
