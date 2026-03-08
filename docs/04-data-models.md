# Data Models

This document outlines the core data models and state interfaces used in the Sakhi application.

## Core Entities Schema

```mermaid
classDiagram
    class User {
        +String name
        +String email
        +String avatar
        +String joinDate
    }

    class HealthProfile {
        +String lastPeriodDate
        +String hasPCOS
        +String cycleRegularity
        +String fertilityGoal
        +Number weight
        +Number height
        +Number age
        +String[] concerns
    }

    class CycleEntry {
        +String date
        +Boolean isPeriod
        +String mood
        +Number weight
        +String[] symptoms
        +String notes
    }

    class ChatMessage {
        +Number id
        +String text
        +String sender
        +String timestamp
        +Boolean saved
    }

    class AppSettings {
        +Boolean darkMode
        +Boolean notifications
        +String language
        +Boolean motivationalNudges
        +Object wellnessReminders
    }

    User "1" *-- "1" HealthProfile : has
    User "1" *-- "*" CycleEntry : logs
    User "1" *-- "*" ChatMessage : sends/receives
    User "1" *-- "1" AppSettings : configures
```

## State Management (AppContext)

The `AppContext` holds the global state for the application. Key state slices include:

- `user`: Current authenticated user details.
- `healthProfile`: User's health data gathered from the questionnaire.
- `cycleEntries`: Array of logged cycle data.
- `weightEntries`: Array of logged weight data.
- `chatMessages`: History of AI chat interactions.
- `settings`: Application preferences (dark mode, notifications).
- `assessments`: Health risk assessments.
- `reports`: Uploaded medical reports.

Currently, all state is persisted to `localStorage` under the key `sakhi_app_data`.
