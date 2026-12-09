/**
 * Cálculos puros del gameplay.
 * Sin dependencias de NestJS/Prisma — fácilmente testeables.
 */

export interface AnswerOutcome {
  isCorrect: boolean;
  streak: number;
  bestStreak: number;
  multiplier: number;
  scoreDelta: number;
  livesLeft: number;
}

const STREAK_MULTIPLIER_STEP = 0.5;
const MAX_MULTIPLIER = 3.5;
const BASE_POINTS = 10;

/** Multiplicador por velocidad según reactionTimeMs (basado en el mock: "8 segundos") */
export function speedMultiplier(reactionTimeMs: number): number {
  const seconds = reactionTimeMs / 1000;
  if (seconds < 4) return 2.0;
  if (seconds < 8) return 1.5;
  return 1.0;
}

/** Multiplicador por racha (basado en el mock: hasta x3.5) */
export function streakMultiplier(streak: number): number {
  const m = 1.0 + streak * STREAK_MULTIPLIER_STEP;
  return Math.min(Number(m.toFixed(2)), MAX_MULTIPLIER);
}

/** Procesa una respuesta y devuelve el nuevo estado */
export function processAnswer(params: {
  isCorrect: boolean;
  reactionTimeMs: number;
  currentStreak: number;
  currentBestStreak: number;
  currentLives: number;
}): AnswerOutcome {
  const { isCorrect, reactionTimeMs, currentStreak, currentBestStreak, currentLives } = params;

  if (!isCorrect) {
    return {
      isCorrect: false,
      streak: 0,
      bestStreak: currentBestStreak,
      multiplier: 1.0,
      scoreDelta: 0,
      livesLeft: Math.max(currentLives - 1, 0),
    };
  }

  const newStreak = currentStreak + 1;
  const mult = streakMultiplier(currentStreak);
  const speed = speedMultiplier(reactionTimeMs);
  const scoreDelta = Math.round(BASE_POINTS * mult * speed);

  return {
    isCorrect: true,
    streak: newStreak,
    bestStreak: Math.max(currentBestStreak, newStreak),
    multiplier: streakMultiplier(newStreak),
    scoreDelta,
    livesLeft: currentLives,
  };
}

/** Calcula el rank final basado en accuracy (basado en el mock: S+, S, A, B, C) */
export function computeRank(accuracy: number): string {
  if (accuracy >= 95) return 'S+';
  if (accuracy >= 90) return 'S';
  if (accuracy >= 80) return 'A';
  if (accuracy >= 70) return 'B';
  return 'C';
}

/** Calcula el XP ganado al final (victoria = accuracy >= requiredAccuracy) */
export function computeXpEarned(params: {
  quizXpReward: number;
  accuracy: number;
  isVictory: boolean;
}): number {
  const { quizXpReward, accuracy, isVictory } = params;
  const factor = isVictory ? accuracy / 100 : 0.2;
  return Math.round(quizXpReward * factor);
}

/** Calcula el próximo xpToNextLevel (curva simple: 5000 fijo por ahora) */
export function computeNextLevelThreshold(_currentLevel: number): number {
  return 5000;
}

/** Aplica XP al stats y calcula level up */
export function applyXp(params: {
  currentLevel: number;
  currentLevelXp: number;
  xpToNextLevel: number;
  xpEarned: number;
}): { level: number; currentLevelXp: number; xpToNextLevel: number } {
  let { currentLevel, currentLevelXp, xpToNextLevel } = params;
  const { xpEarned } = params;

  currentLevelXp += xpEarned;

  while (currentLevelXp >= xpToNextLevel) {
    currentLevelXp -= xpToNextLevel;
    currentLevel += 1;
    xpToNextLevel = computeNextLevelThreshold(currentLevel);
  }

  return { level: currentLevel, currentLevelXp, xpToNextLevel };
}
