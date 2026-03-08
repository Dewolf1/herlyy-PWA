# System Architecture

This document describes the high-level system architecture and component structure of the Sakhi app.

## Technology Stack
- **Frontend Framework**: React + Vite
- **Styling**: Tailwind CSS + Shadcn UI
- **State Management**: React Context (`AppContext`)
- **Storage**: LocalStorage (current) / Supabase (planned)
- **Routing**: Component-based conditional rendering (in `App.tsx`)

## Component Architecture

```mermaid
graph TD
    App[App.tsx] --> Provider[AppProvider]
    Provider --> AppContent[AppContent]
    
    AppContent --> Nav[BottomNav]
    AppContent --> Screens[Screens Container]
    AppContent --> Toaster[Toaster]
    AppContent --> Tutorial[AppTutorial]
    
    Screens --> Home[HomeScreen]
    Screens --> Tracker[CycleTrackerScreen]
    Screens --> AI[AIChatScreen]
    Screens --> Profile[ProfileScreen]
    Screens --> Doctors[DoctorsScreen]
    
    Home --> HealthScore[HealthScoreWidget]
    Home --> Streak[StreakTracker]
    Home --> DailyTrack[DailyTrackers]
    Home --> QuickActions[QuickActionButton]
```

## Data Flow Architecture

```mermaid
flowchart LR
    UI[UI Components] <--> Context[AppContext]
    
    subgraph State Management
        Context --> UserState[User State]
        Context --> HealthState[Health Profile]
        Context --> TrackingState[Cycle/Weight Data]
        Context --> ChatState[AI Chat History]
    end
    
    Context <--> Storage[(LocalStorage)]
    
    %% Planned Backend Integration
    Context -.-> API[Supabase API]
    API -.-> DB[(PostgreSQL)]
    
    classDef planned stroke-dasharray: 5 5;
    class API,DB planned;
```
