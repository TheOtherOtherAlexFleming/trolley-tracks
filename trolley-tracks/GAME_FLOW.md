# Game Flow Diagram

## Visual Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     TROLLEY TRACKS                          │
│                    Multiplayer Game                         │
└─────────────────────────────────────────────────────────────┘

┌──────────────┐                        ┌──────────────┐
│   BROWSER    │                        │   MOBILE     │
│   (Host)     │◄──── Socket.IO ───────►│  (Players)   │
└──────────────┘                        └──────────────┘
```

## Detailed Flow

### 1️⃣ Setup Phase

```
┌─────────────────────┐
│   Browser Opens     │
│  Creates Session    │
│    Shows ID: AB12   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Players Join via   │
│   Mobile Devices    │
│  Enter ID: AB12     │
│  Choose Name/Icon   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Lobby Screen      │
│ "Waiting for        │
│   Players..."       │
│                     │
│ [Begin Game] (2+)   │
└─────────────────────┘
```

### 2️⃣ Round Start

```
┌─────────────────────┐
│   Generate Tree     │
│                     │
│      Layer 1        │
│    /          \     │
│  Layer 2  Layer 2   │
│  /    \    /    \   │
│ L3 L3 L3 L3 L3 L3   │
│ 1  2  3  4  5  6  7 8│
│                     │
│   8 Stations        │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   90 Second Timer   │
│      Starts         │
└─────────────────────┘
```

### 3️⃣ Player Selection (Mobile)

```
Step 1: Choose Own Station
┌─────────────────────┐
│ Where will YOU end  │
│      up?            │
│                     │
│  [1] [2] [3] [4]   │
│  [5] [6] [7] [8]   │
└──────────┬──────────┘
           │ (select)
           ▼
Step 2: Guess Player 2
┌─────────────────────┐
│ Where will ALEX     │
│      end up?        │
│                     │
│  [1] [2] [3] [4]   │
│  [5] [6] [7] [8]   │
└──────────┬──────────┘
           │ (select)
           ▼
Step 3: Guess Player 3
┌─────────────────────┐
│ Where will SARAH    │
│      end up?        │
│                     │
│  [1] [2] [3] [4]   │
│  [5] [6] [7] [8]   │
└──────────┬──────────┘
           │ (all done)
           ▼
┌─────────────────────┐
│ Decisions Locked!   │
│                     │
│ Waiting for round   │
│   to resolve...     │
└─────────────────────┘
```

### 4️⃣ Resolution Trigger

```
┌─────────────────────┐
│  Timer Expires OR   │
│ All Players Submit  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Check for Shame    │
│   List (incomplete) │
└──────────┬──────────┘
           │
           ├─ YES ──►┌──────────────┐
           │         │ Show Shame   │
           │         │    List      │
           │         └──────────────┘
           │
           ▼
┌─────────────────────┐
│  Reveal Results     │
└─────────────────────┘
```

### 5️⃣ Results Display (Browser)

```
┌─────────────────────────────────────┐
│        TRACK NETWORK                │
│                                     │
│   Decision Layer 1                  │
│      /            \                 │
│   Decision L2   Decision L2         │
│    /      \       /      \          │
│  Dec L3  Dec L3  Dec L3  Dec L3     │
│                                     │
│ Station: 1  2  3  4  5  6  7  8    │
│         🚗     🎩  🐕            🐈  │
│        Alex  Sarah Tom         Emma │
└─────────────────────────────────────┘

Scoring:
- You guessed Alex → Station 1 ✅ +1 point
- You guessed Sarah → Station 5 ❌ +0 points
- You guessed Tom → Station 4 ✅ +1 point
- You guessed Emma → Station 8 ✅ +1 point

Your Score: 3 points this round!
```

### 6️⃣ Round Progression

```
Round 1 ──► Round 2 ──► Round 3 ──► Round 4 ──► Round 5
   │           │           │           │           │
   ▼           ▼           ▼           ▼           ▼
 Score       Score       Score       Score      FINAL
Updates     Updates     Updates     Updates    SCORES
```

### 7️⃣ Game Over

```
┌─────────────────────────────────────┐
│         FINAL STANDINGS             │
│                                     │
│  🥇 #1  🚗 Alex      15 pts        │
│  🥈 #2  🎩 Sarah     12 pts        │
│  🥉 #3  🐕 Tom       10 pts        │
│     #4  🐈 Emma       8 pts        │
│                                     │
│      Press "Continue?"              │
│       to play again!                │
└─────────────────────────────────────┘
```

## Complete Game Loop

```
     ┌──────────────────────┐
     │   Create Session     │
     └──────────┬───────────┘
                │
                ▼
     ┌──────────────────────┐
     │   Players Join       │
     └──────────┬───────────┘
                │
                ▼
     ┌──────────────────────┐
  ┌─►│   Start Round        │
  │  └──────────┬───────────┘
  │             │
  │             ▼
  │  ┌──────────────────────┐
  │  │   90s Timer +        │
  │  │   Player Selections  │
  │  └──────────┬───────────┘
  │             │
  │             ▼
  │  ┌──────────────────────┐
  │  │   Reveal Results     │
  │  └──────────┬───────────┘
  │             │
  │             ▼
  │  ┌──────────────────────┐
  │  │   Award Points       │
  │  └──────────┬───────────┘
  │             │
  │             ▼
  │  ┌──────────────────────┐
  │  │   Round < 5?         │
  │  └──────────┬───────────┘
  │             │
  │        YES  │  NO
  └─────────────┤
                │
                ▼
     ┌──────────────────────┐
     │   Show Leaderboard   │
     └──────────┬───────────┘
                │
                ▼
     ┌──────────────────────┐
     │   Reset Game?        │
     └──────────────────────┘
           YES │  NO
               │
               ▼
           (Back to Lobby)
```

## Data Flow

```
┌──────────────┐
│   Browser    │──► create-session ──────┐
│              │                          │
│              │◄── session created ──────┤
└──────────────┘                          │
                                          │
┌──────────────┐                          │
│   Mobile 1   │──► join-session ─────────┤
│              │                          ▼
│              │◄── player-joined ───┌─────────┐
└──────────────┘                     │ Server  │
                                     │  Game   │
┌──────────────┐                     │  State  │
│   Mobile 2   │──► join-session ────►         │
│              │                     │         │
│              │◄── player-joined ───┤         │
└──────────────┘                     └─────────┘
                                          │
┌──────────────┐                          │
│  Any Player  │──► start-game ───────────┤
└──────────────┘                          │
                                          │
                 ◄─── game-started ───────┤
                 (all devices)            │
                                          │
┌──────────────┐                          │
│   Mobile 1   │──► submit-selections ────┤
└──────────────┘                          │
                                          │
┌──────────────┐                          │
│   Mobile 2   │──► submit-selections ────┤
└──────────────┘                          │
                                          ▼
                 ◄─── round-resolved ──┌─────────┐
                 (all devices)         │ Results │
                                       │Scoring  │
                                       └─────────┘
```

## Timing Sequence

```
Timeline:
0:00  ┌─ Round Starts
      │  Decision tree displayed
      │
0:01  │  Timer: 89s
      │  Players begin selecting
      │
0:30  │  Timer: 60s
      │  Some players submitted
      │
1:15  │  Timer: 15s
      │  Most players submitted
      │
1:30  └─ Timer: 0s OR All Submitted
      ┌─ Resolution Phase
      │
1:31  │  Shame list (if any) - 3s
      │
1:34  │  Results revealed
      │
1:40  │  Points awarded
      │
1:45  │  "Next Round" button
      │
1:50  └─ Click to continue
      ┌─ Next Round Starts
```

## Player States

```
┌────────────┐
│   LOGIN    │──► Enter session
└─────┬──────┘
      │
      ▼
┌────────────┐
│   LOBBY    │──► Wait for players
└─────┬──────┘
      │
      ▼
┌────────────┐
│  PLAYING   │──► Make selections
└─────┬──────┘
      │
      ▼
┌────────────┐
│   LOCKED   │──► Wait for results
└─────┬──────┘
      │
      ▼
┌────────────┐
│ GAME_OVER  │──► View leaderboard
└────────────┘
```

## Decision Tree Example

```
                  [Layer 1]
            "Rather be famous or rich?"
                /              \
            Famous            Rich
              /                  \
        [Layer 2]            [Layer 2]
    "Coffee or Tea?"    "Beach or Mountains?"
      /        \            /          \
   Coffee     Tea       Beach      Mountains
    /  \      /  \       /  \         /    \
  [L3] [L3] [L3] [L3]  [L3] [L3]   [L3]  [L3]
   1    2    3    4     5    6      7     8

Final Stations: 1  2  3  4  5  6  7  8
```

## Scoring Example

```
Scenario: 4 players

Round Results:
- Alex chose Station 3
- Sarah chose Station 5
- Tom chose Station 3
- Emma chose Station 7

Your Guesses:
- Alex → Station 3 ✅ (correct!)
- Sarah → Station 4 ❌ (wrong)
- Tom → Station 3 ✅ (correct!)
- Emma → Station 7 ✅ (correct!)

Points This Round: 3
(1 point per correct guess)

Total Score After 5 Rounds:
Round 1: 2 pts
Round 2: 3 pts
Round 3: 1 pt
Round 4: 3 pts
Round 5: 4 pts
──────────────
Total:  13 pts
```

---

For complete implementation details, see **CLAUDE.md**.
For testing this flow, see **TESTING_CHECKLIST.md**.
