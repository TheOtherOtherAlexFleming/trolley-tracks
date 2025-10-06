# Product Requirements Document: Trolley Tracks (Multiplayer Decision Game)

## Summary
A multiplayer game hosted in a web browser where participants interact using their phones (similar to Jackbox games). Players predict each other's choices through branching decision paths, themed around the trolley problem with a comedic twist.

## Game Structure
The game consists of multiple rounds where participants (max 6) score points, with the highest-scoring player winning. Each round generates a "trolley track network" of decision branches with two choices at each junction. Each decision consists of a question with two possible answers (e.g., "Life without?" with options "Telephone" or "Toilet paper", or "To avoid a fine?" with options "You pretend to faint" or "You give your friend's name instead"). 

There will be:
- **Layer one**: One top-level junction
- **Layer two**: Two junctions (one for each track from layer one)
- **Layer three**: Four junctions (one for each track from layer two)
- **Final destinations**: Eight stations at the bottom

Each player guesses which station other players will reach based on their predicted choices at each junction, then locks in one of the eight stations as their guess. They also provide their own destination for the round. One point is awarded for every correct guess. The game ends after 5 rounds, with ties allowed for equal points.

## Login System
Similar to jackbox.tv, the home screen displays a URL address and game session ID. Each player visits the URL and enters the session ID shown on the browser screen. Players provide a username and choose an icon and color to represent their trolley in the game.

**Disconnection handling**: Players who disconnect will disappear from the game. If they rejoin the session with the same username, they will rejoin starting from the next round.

## Round Structure
Each round, the trolley track network draws itself from top to bottom with a new set of decisions. A 90-second timer starts, and players (represented by trolleys in their chosen color and icon) appear at the top of the tracks above layer one.

During the decision phase:
1. Players' phones display: "Choose your station" with single-select options 1-8 corresponding to the eight stations
2. After selection, screen swipes right to show: "Choose {next_player}'s station" with options 1-8
3. This continues for each player
4. No "back" or "undo" buttons available
5. Final selection changes mobile screen to: "Decisions locked!"

The round resolves when either:
- The 90-second timer expires, OR
- All players have chosen all destinations

### Shame List for Incomplete Selections
If any players haven't completed their selections when time expires, a "shame list" appears on the browser screen before animations commence. This shows all non-completing players tied up on the tracks (featuring their icons as heads and their names clearly displayed). A trolley promptly runs over them in a comedic fashion. 

**Gameplay consequence**: Players who didn't complete selections receive points only for the players they successfully guessed (if any), receiving zero points for players they didn't guess.

### Decision Reveal Animation
One at a time, trolleys move down the track network in its entirety, leaving a colored trail and stopping at their station, which then displays their name above it. 

**Comical collision element**: As each trolley travels, it comically runs over a stick-figure person **after each decision junction** (not once per route). This means each trolley runs over three stick figures total during their journey (one after layer one, one after layer two, one after layer three). The people pop back up after each trolley passes.

**Freed people celebration**: At the end of the round, any stick-figure people on decision tracks that no trolley took are freed and do a little celebration animation (arms up, jumping, etc.).

After each trolley reaches their station, points are awarded. Each player who correctly guessed that destination (excluding the actual trolley player) receives one point, displayed on-screen next to their name with a **~5 second animation/pause** to highlight the point gain.

**Incorrect guesses display**: After points are awarded, the *other* (incorrect) players' guesses are shown as paths in their colors leading to their incorrect station guesses. The text "Close, but not quite!" appears on screen during this moment.

If correct guess tracks overlap, trails sit alongside one another. If stations are shared by multiple correct guessers, names appear stacked clearly above the station. Once all trolleys complete their routes and all incorrect guesses are shown, a "Next Round!" text box appears center-screen, then resets to the next round.

## Screen Layouts

### Main Menu (Browser)
The interior of a **train conductor's office/station control room**. Each player's name/icon/color appears on a **departure board** when they log in. The login URL and session ID are displayed prominently on a **chalkboard on the wall** in large, clear text.

**Important**: Once players begin logging in, the browser requires no further interaction. It automatically progresses through all game states. The person who opened the browser can participate as a player on their phone like everyone else.

### Mobile Login Screen
Same train station control room background with an overlay featuring:
- Session ID text field
- Username text field
- Color selector with 8 colors
- Icon selector with all Monopoly pieces as choices
- "Start" button

After "Start" is pressed, fields disappear and a "Waiting for Players" banner appears with a "Begin Game" button (enabled when 2+ players are present). Any player can press "Begin Game" to start.

### Game Round Screen (Browser)
Displays a **trolley track network** with:
- **Top section**: Sky/cityscape background with each player's name, icon, and current score displayed
- **Middle section**: Three layers of track junctions with decision questions and answer text at each split
- **Bottom section**: Eight stations numbered 1-8

### End Screen (After 5 Rounds)
A **train station departure board style leaderboard** with gold, silver, and bronze medals beside 1st, 2nd, and 3rd places. Equal placings all receive medals (e.g., in a four-player game: Jack 1st, Alannah/Steve/Brian all 2nd).

Mobile displays the same screen with a "Continue?" button that resets the session and returns to the login screen for both mobile and browser. Player scores are reset completely—each game is a fresh start.

## Aesthetic
Cartoon-style with a fun cartoon font and basic visuals. The trolleys should be **abstract/geometric** (no faces or humanization—think simple colored shapes on wheels). The stick-figure people getting "bonked" should be clearly comedic (stars/birds circling heads, exaggerated reactions). 

**Color accessibility**: Provide icons or different track patterns (dashed, dotted, solid) where colors could overlap. Station numbers should be large and clear.

## MVP Requirements
The first version will feature:
- Minimal styling (basic enough to understand game flow)
- 72 decisions (18 for MVP, 54 to be added later)
- **Tech stack**: React frontend with JavaScript backend
- **No database or persistent state** for MVP—use static files with temporary in-memory state
- Minimal viable hosting for testing with mobile devices (Android and iPhone) - localhost, free hosting, or similar solution
- No sound effects
- No tutorial screen
- Player scores reset each game
- Decisions presented in **completely random order**

## Decision Examples (18 for MVP)

Each decision must include a question and two possible answers:

1. "Get laid where?: In a boxcar / On a crowded platform"
2. "A whole lifetime without?: Telephone / Toilet paper"
3. "The worst neighbors?: 3 babies who cry non-stop / A couple banging 24/7"
4. "To avoid a fine?: You pretend to faint / You give your friend's name instead"
5. "At the bar?: Drinks are on me! / I forgot my wallet..."
6. "You would rather be?: Famous / Millionaire"
7. "Choose your superpower?: Read minds / Fly"
8. "You find $100 on the ground?: Keep it / Try to find the owner"
9. "On a deserted island?: Unlimited food / Unlimited entertainment"
10. "Your ex texts 'Hey'?: Reply / Leave on read"
11. "Zombie apocalypse weapon?: Chainsaw / Baseball bat"
12. "Time travel to?: Meet your ancestors / Meet your descendants"
13. "Win the lottery?: Tell everyone / Tell no one"
14. "Bad haircut?: Shave it all off / Wear a hat for months"
15. "First date disaster?: Food poisoning / You run into your ex"
16. "Caught in a lie?: Double down / Admit it immediately"
17. "Awkward encounter?: Wave at someone who wasn't waving at you / Get their name wrong"
18. "Choose one?: No sex for a year / Everyone thinks you have chlamydia"

## Out of Scope Features (Future Considerations)

### Save-a-Person Mechanic
After selecting station guesses for all players, each player would have an opportunity to place themselves on a track that no one will choose. If successful (i.e., no trolley goes down that track), they receive an extra half point. The stick figure on that track would be "saved" and do a celebration, with the saving player's name/icon displayed briefly.

**Note**: This mechanic is not confirmed for implementation and should not be included in the MVP. It's documented here for potential future development.

---

## Summary of Key Technical Requirements

- **Frontend**: React
- **Backend**: JavaScript (Node.js)
- **State Management**: Temporary in-memory state, no database
- **Deployment**: Static file hosting acceptable for MVP
- **Mobile Support**: Must work on Android and iPhone browsers
- **Real-time Communication**: WebSocket or similar for syncing browser and mobile devices

---

## Implementation Notes

This PRD is designed to be comprehensive enough for a coding agent to build the MVP with minimal adjustments. All core mechanics, user flows, and technical requirements are documented. Focus on getting the core gameplay loop working first, then refine styling and animations as needed.