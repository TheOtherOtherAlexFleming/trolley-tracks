# Testing Strategy for Trolley Tracks

## Overview
This document outlines the testing approach for Trolley Tracks, focusing on a lean but comprehensive strategy that covers fundamental game mechanics and socket communication.

## Testing Philosophy
- **Start Lean**: Focus on critical game logic and socket events first
- **Server-First**: Backend logic is deterministic and easier to test
- **Integration over Unit**: Most value comes from testing socket communication flows
- **Manual E2E for Now**: Full end-to-end testing deferred until MVP stabilizes

## Testing Stack

### Server-Side Testing
- **Framework**: Mocha + Chai (lightweight, Node-friendly)
- **Socket Testing**: socket.io-client for testing real-time communication
- **Coverage**: Game state logic, socket event handlers, round resolution

### Client-Side Testing (Future Phase)
- **Framework**: Vitest (Vite-native, fast)
- **Component Testing**: React Testing Library
- **Deferred**: UI tests until core mechanics are stable

## Test Categories

### 1. Game State Tests (Unit)
**File**: `server/test/gameState.test.js`

Core game logic that should be tested:
- ✅ Session creation and ID uniqueness
- ✅ Player join/leave mechanics
- ✅ Decision tree generation (7 questions, proper structure)
- ✅ Score calculation
- ✅ Leaderboard ranking with ties
- ✅ Round advancement logic

### 2. Socket Event Tests (Integration)
**File**: `server/test/socketEvents.test.js`

Critical socket flows to test:
- ✅ Session creation flow
- ✅ Player joining (success/failure cases)
- ✅ Game start (min 2 players)
- ✅ **Player submissions** (individual + all submitted)
- ✅ **Timer expiration handling**
- ✅ Round resolution and point awarding
- ✅ Next round transition
- ✅ Game over with leaderboard

### 3. Timer Logic Tests (Integration)
**File**: `server/test/timer.test.js`

Timer-specific scenarios:
- ✅ Round resolves when all players submit (before timer)
- ✅ Round resolves when timer expires
- ✅ Shame list includes players who didn't submit
- ✅ Timer doesn't interfere after round resolved

## Known Issues to Test & Fix

### Bug 1: Timer Not Ending When All Players Vote
**Issue**: Timer continues ticking even when all players have submitted
**Root Cause**: Client checks timer independently, doesn't stop when `allSubmitted = true`
**Test**: When all players submit before timer, round should resolve immediately
**Location**: `server/index.js:108` - resolveRound() called but timer keeps checking

### Bug 2: Nothing Happens When Timer Expires
**Issue**: Browser doesn't show results when timer hits 0
**Root Cause**: `check-timer` event only sent from browser, but resolveRound may not trigger UI update
**Test**: When timer expires, round should resolve and emit `round-resolved`
**Location**: `client/src/components/browser/GameRound.jsx:15-16` and `server/index.js:121-123`

## Test Setup Instructions

### 1. Install Testing Dependencies
```bash
cd server
npm install --save-dev mocha chai socket.io-client
```

### 2. Update package.json
Add test script:
```json
"scripts": {
  "start": "node index.js",
  "dev": "node index.js",
  "test": "mocha test/**/*.test.js --exit"
}
```

### 3. Create Test Directory
```bash
mkdir server/test
```

## Running Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test -- test/gameState.test.js

# Run with watch mode (optional, requires mocha --watch)
npm test -- --watch
```

## Test Coverage Goals

### Phase 1 (Current - MVP Validation)
- [ ] 80%+ coverage of game state logic
- [ ] All critical socket events tested
- [ ] Timer bugs identified and fixed with tests

### Phase 2 (Post-MVP)
- [ ] Client-side component tests
- [ ] UI interaction tests (Vitest + React Testing Library)
- [ ] Performance tests (concurrent users)

### Phase 3 (Production Ready)
- [ ] E2E tests with Playwright/Cypress
- [ ] Load testing (Socket.IO stress tests)
- [ ] Browser compatibility tests

## Sample Test Cases

### Example: All Players Submit Before Timer
```javascript
it('should resolve round immediately when all players submit', async () => {
  // Setup: 2 players in game
  // Player 1 submits
  // Player 2 submits
  // Expect: 'round-resolved' emitted immediately (before 90s)
  // Expect: Timer does not continue to 0
});
```

### Example: Timer Expiration
```javascript
it('should resolve round when timer expires', async () => {
  // Setup: Game started, timer set to 1 second (mock)
  // Wait for timer expiration
  // Expect: 'round-resolved' emitted
  // Expect: Shame list includes non-submitters
});
```

## Testing Best Practices

1. **Isolate Tests**: Each test creates its own session
2. **Clean Up**: Disconnect sockets after each test
3. **Mock Time**: Use fake timers for timer tests (sinon.useFakeTimers)
4. **Descriptive Names**: Test names should describe the scenario
5. **Arrange-Act-Assert**: Clear test structure

## Future Enhancements

- **Test Fixtures**: Reusable player/session setup
- **Helper Functions**: Common assertion patterns
- **CI Integration**: GitHub Actions for automated testing
- **Coverage Reports**: Istanbul/NYC for coverage metrics
- **Mutation Testing**: Stryker for test effectiveness

## Debugging Tests

```bash
# Run with debug output
DEBUG=socket.io* npm test

# Run single test file
npm test -- test/socketEvents.test.js

# Increase timeout for slow tests
npm test -- --timeout 5000
```

## Notes

- Timer tests may need fake timers to avoid long waits
- Socket tests should have proper cleanup to prevent port conflicts
- Game state tests are synchronous and fast
- Integration tests may need short delays for async operations

## Questions to Address

- Should we test disconnection during active round?
- How to handle reconnection scenarios in tests?
- Need tests for concurrent sessions?
- Edge case: What if all players disconnect during round?
