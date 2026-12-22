process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://quizpulse:quizpulse@localhost:5433/quizpulse_test';
process.env.NODE_ENV = 'test';
