import {
  speedMultiplier,
  streakMultiplier,
  processAnswer,
  computeRank,
  computeXpEarned,
  applyXp,
} from './gameplay.calculator';

describe('gameplay.calculator', () => {
  describe('speedMultiplier', () => {
    it('should return 2.0 for responses under 4 seconds', () => {
      expect(speedMultiplier(0)).toBe(2.0);
      expect(speedMultiplier(500)).toBe(2.0);
      expect(speedMultiplier(2000)).toBe(2.0);
      expect(speedMultiplier(3999)).toBe(2.0);
    });

    it('should return 1.5 for responses between 4 and 8 seconds', () => {
      expect(speedMultiplier(4000)).toBe(1.5);
      expect(speedMultiplier(6000)).toBe(1.5);
      expect(speedMultiplier(7999)).toBe(1.5);
    });

    it('should return 1.0 for responses 8 seconds or more', () => {
      expect(speedMultiplier(8000)).toBe(1.0);
      expect(speedMultiplier(15000)).toBe(1.0);
      expect(speedMultiplier(60000)).toBe(1.0);
    });
  });

  describe('streakMultiplier', () => {
    it('should return 1.0 with no streak', () => {
      expect(streakMultiplier(0)).toBe(1.0);
    });

    it('should increase 0.5 per streak level', () => {
      expect(streakMultiplier(1)).toBe(1.5);
      expect(streakMultiplier(2)).toBe(2.0);
      expect(streakMultiplier(3)).toBe(2.5);
      expect(streakMultiplier(4)).toBe(3.0);
    });

    it('should cap at 3.5 max multiplier', () => {
      expect(streakMultiplier(5)).toBe(3.5);
      expect(streakMultiplier(10)).toBe(3.5);
      expect(streakMultiplier(100)).toBe(3.5);
    });
  });

  describe('processAnswer — correct', () => {
    it('should add score, increment streak, keep lives on correct fast answer', () => {
      const outcome = processAnswer({
        isCorrect: true,
        reactionTimeMs: 3000,
        currentStreak: 0,
        currentBestStreak: 0,
        currentLives: 3,
      });

      expect(outcome).toEqual({
        isCorrect: true,
        streak: 1,
        bestStreak: 1,
        multiplier: 1.5,
        scoreDelta: 20,
        livesLeft: 3,
      });
    });

    it('should apply both streak and speed multipliers', () => {
      const outcome = processAnswer({
        isCorrect: true,
        reactionTimeMs: 2000,
        currentStreak: 4,
        currentBestStreak: 4,
        currentLives: 3,
      });

      expect(outcome.scoreDelta).toBe(60);
      expect(outcome.streak).toBe(5);
      expect(outcome.bestStreak).toBe(5);
    });

    it('should cap streak multiplier at 3.5 even with high streak', () => {
      const outcome = processAnswer({
        isCorrect: true,
        reactionTimeMs: 10000,
        currentStreak: 10,
        currentBestStreak: 10,
        currentLives: 3,
      });

      expect(outcome.scoreDelta).toBe(35);
    });

    it('should update bestStreak when new streak exceeds it', () => {
      const outcome = processAnswer({
        isCorrect: true,
        reactionTimeMs: 5000,
        currentStreak: 5,
        currentBestStreak: 5,
        currentLives: 3,
      });

      expect(outcome.bestStreak).toBe(6);
    });

    it('should NOT lower bestStreak when current streak is below it', () => {
      const outcome = processAnswer({
        isCorrect: true,
        reactionTimeMs: 5000,
        currentStreak: 2,
        currentBestStreak: 10,
        currentLives: 3,
      });

      expect(outcome.bestStreak).toBe(10);
      expect(outcome.streak).toBe(3);
    });
  });

  describe('processAnswer — incorrect', () => {
    it('should reset streak, lose a life, no score on incorrect answer', () => {
      const outcome = processAnswer({
        isCorrect: false,
        reactionTimeMs: 3000,
        currentStreak: 5,
        currentBestStreak: 5,
        currentLives: 3,
      });

      expect(outcome).toEqual({
        isCorrect: false,
        streak: 0,
        bestStreak: 5,
        multiplier: 1.0,
        scoreDelta: 0,
        livesLeft: 2,
      });
    });

    it('should not go below 0 lives', () => {
      const outcome = processAnswer({
        isCorrect: false,
        reactionTimeMs: 3000,
        currentStreak: 0,
        currentBestStreak: 0,
        currentLives: 0,
      });

      expect(outcome.livesLeft).toBe(0);
    });

    it('should lose only 1 life even if already at 1', () => {
      const outcome = processAnswer({
        isCorrect: false,
        reactionTimeMs: 3000,
        currentStreak: 3,
        currentBestStreak: 3,
        currentLives: 1,
      });

      expect(outcome.livesLeft).toBe(0);
    });
  });

  describe('computeRank', () => {
    it('should return S+ for accuracy >= 95', () => {
      expect(computeRank(95)).toBe('S+');
      expect(computeRank(99.9)).toBe('S+');
      expect(computeRank(100)).toBe('S+');
    });

    it('should return S for accuracy 90-94.99', () => {
      expect(computeRank(90)).toBe('S');
      expect(computeRank(94.99)).toBe('S');
    });

    it('should return A for accuracy 80-89.99', () => {
      expect(computeRank(80)).toBe('A');
      expect(computeRank(89.99)).toBe('A');
    });

    it('should return B for accuracy 70-79.99', () => {
      expect(computeRank(70)).toBe('B');
      expect(computeRank(79.99)).toBe('B');
    });

    it('should return C for accuracy below 70', () => {
      expect(computeRank(69.99)).toBe('C');
      expect(computeRank(50)).toBe('C');
      expect(computeRank(0)).toBe('C');
    });
  });

  describe('computeXpEarned', () => {
    it('should earn full XP proportional to accuracy on victory', () => {
      expect(
        computeXpEarned({
          quizXpReward: 500,
          accuracy: 100,
          isVictory: true,
        }),
      ).toBe(500);

      expect(
        computeXpEarned({
          quizXpReward: 500,
          accuracy: 80,
          isVictory: true,
        }),
      ).toBe(400);
    });

    it('should earn only 20% XP on non-victory', () => {
      expect(
        computeXpEarned({
          quizXpReward: 500,
          accuracy: 40,
          isVictory: false,
        }),
      ).toBe(100);
    });

    it('should round XP to integer', () => {
      expect(
        computeXpEarned({
          quizXpReward: 333,
          accuracy: 100,
          isVictory: true,
        }),
      ).toBe(333);

      expect(
        computeXpEarned({
          quizXpReward: 500,
          accuracy: 85.5,
          isVictory: true,
        }),
      ).toBe(428);
    });
  });

  describe('applyXp', () => {
    it('should not level up if XP does not cross threshold', () => {
      const result = applyXp({
        currentLevel: 1,
        currentLevelXp: 100,
        xpToNextLevel: 5000,
        xpEarned: 200,
      });

      expect(result).toEqual({
        level: 1,
        currentLevelXp: 300,
        xpToNextLevel: 5000,
      });
    });

    it('should level up once when crossing threshold', () => {
      const result = applyXp({
        currentLevel: 1,
        currentLevelXp: 4900,
        xpToNextLevel: 5000,
        xpEarned: 200,
      });

      expect(result.level).toBe(2);
      expect(result.currentLevelXp).toBe(100);
      expect(result.xpToNextLevel).toBe(5000);
    });

    it('should level up multiple times with large XP', () => {
      const result = applyXp({
        currentLevel: 1,
        currentLevelXp: 0,
        xpToNextLevel: 5000,
        xpEarned: 18000,
      });

      expect(result.level).toBe(4);
      expect(result.currentLevelXp).toBe(3000);
      expect(result.xpToNextLevel).toBe(5000);
    });

    it('should handle exactly hitting threshold', () => {
      const result = applyXp({
        currentLevel: 1,
        currentLevelXp: 4500,
        xpToNextLevel: 5000,
        xpEarned: 500,
      });

      expect(result.level).toBe(2);
      expect(result.currentLevelXp).toBe(0);
    });

    it('should handle zero XP earned', () => {
      const result = applyXp({
        currentLevel: 5,
        currentLevelXp: 3000,
        xpToNextLevel: 5000,
        xpEarned: 0,
      });

      expect(result).toEqual({
        level: 5,
        currentLevelXp: 3000,
        xpToNextLevel: 5000,
      });
    });
  });
});
