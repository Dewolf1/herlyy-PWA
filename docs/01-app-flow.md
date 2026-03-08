# App Flow & User Journey

This document outlines the user journey and navigation flow within the Sakhi app.

## Main Application Flow

```mermaid
graph TD
    A[Splash Screen] --> B{First Time User?}
    B -- Yes --> C[Onboarding]
    C --> D[Auth Screen]
    D --> E[Health Questionnaire]
    E --> F[App Tutorial]
    F --> G[Home Screen]
    
    B -- No --> H{Authenticated?}
    H -- No --> D
    H -- Yes --> I[Welcome Screen]
    I --> G
    
    %% Main Navigation from Home
    G --> J[Cycle Tracker]
    G --> K[AI Chat]
    G --> L[Health Profile]
    G --> M[Community]
    G --> N[More...]
```

## Authentication & Onboarding Flow

```mermaid
sequenceDiagram
    participant U as User
    participant A as App (React)
    participant S as Local Storage
    
    U->>A: Open App
    A->>S: Check Onboarding Status
    alt Not Seen
        A->>U: Show Onboarding
        U->>A: Complete Onboarding
        A->>S: Save Onboarding Done
    end
    
    A->>U: Show Auth (Login/Signup)
    U->>A: Submit Credentials
    
    alt New Signup
        A->>U: Show Health Questionnaire
        U->>A: Submit Health Data
        A->>S: Save Health Profile
        A->>U: Show App Tutorial
    else Returning User
        A->>S: Check Questionnaire Status
        A->>U: Show Welcome Back
    end
    
    A->>U: Navigate to Home Dashboard
```
