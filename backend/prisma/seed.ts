import {
  PrismaClient,
  Prisma,
  Difficulty,
  QuizMode,
  QuizStatus,
  Role,
} from '@prisma/client';

const prisma = new PrismaClient();

interface CategorySeed {
  slug: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  difficultyDefault: Difficulty;
  tags: string[];
  popularity: number;
}

interface QuizSeed {
  code: string;
  slug: string;
  title: string;
  description: string;
  categorySlug: string;
  difficulty: Difficulty;
  mode: QuizMode;
  questionCount: number;
  estimatedMinutes: number;
  xpReward: number;
  coinReward: number;
  status: QuizStatus;
  isFeatured: boolean;
  playCount: number;
  avgRating: number;
  ratingCount: number;
  tags: string[];
}

const categories: CategorySeed[] = [
  { slug: 'ciencia', name: 'Ciencia & Naturaleza', description: 'Física cuántica, biología celular, astronomía y ecosistemas planetarios.', icon: 'science', color: 'primary', difficultyDefault: Difficulty.INTERMEDIO, tags: ['Física cuántica', 'Biología', 'Astronomía'], popularity: 98 },
  { slug: 'tecnologia', name: 'Tecnología & Dev', description: 'Python, JavaScript moderno, arquitecturas cloud y machine learning.', icon: 'terminal', color: 'secondary', difficultyDefault: Difficulty.EXPERTO, tags: ['Python', 'JavaScript', 'Arquitectura', 'IA'], popularity: 95 },
  { slug: 'historia', name: 'Historia & Mitología', description: 'Dinastías olvidadas, panteones grecorromanos y el convulso siglo XX.', icon: 'account_balance', color: 'tertiary', difficultyDefault: Difficulty.INTERMEDIO, tags: ['Civilizaciones', 'Siglo XX', 'Leyendas'], popularity: 92 },
  { slug: 'cine', name: 'Cine, TV & Cultura Pop', description: 'Clásicos del celuloide, sagas de anime y universos cinematográficos.', icon: 'movie_filter', color: 'primary', difficultyDefault: Difficulty.PRINCIPIANTE, tags: ['Películas', 'Anime', 'Streaming'], popularity: 94 },
  { slug: 'geografia', name: 'Geografía & Banderas', description: 'Banderas remotas, capitales mundiales, orografía y fronteras insólitas.', icon: 'public', color: 'secondary', difficultyDefault: Difficulty.INTERMEDIO, tags: ['Capitales', 'Maravillas', 'Cartografía'], popularity: 88 },
  { slug: 'musica', name: 'Música & Artes', description: 'Del barroco al rock progresivo, vanguardias pictóricas y arquitectura.', icon: 'palette', color: 'primary', difficultyDefault: Difficulty.INTERMEDIO, tags: ['Rock clásico', 'Compositores', 'Pintura'], popularity: 89 },
  { slug: 'videojuegos', name: 'Videojuegos & Gaming', description: 'Arcades de los 80s, narrativa RPG, Esports y secretos de la industria.', icon: 'sports_esports', color: 'tertiary', difficultyDefault: Difficulty.PRINCIPIANTE, tags: ['Historia del gaming', 'Esports', 'Lore'], popularity: 97 },
  { slug: 'matematicas', name: 'Matemáticas & Lógica', description: 'Acertijos deductivos, paradojas, velocidad de cálculo y patrones.', icon: 'psychology', color: 'error', difficultyDefault: Difficulty.MAESTRO, tags: ['Acertijos', 'Cálculo mental', 'Series'], popularity: 85 },
];

const quizzes: QuizSeed[] = [
  {
    code: 'JS-2024-MOD',
    slug: 'es-modern-js',
    title: 'Mundo Frontend: JavaScript Moderno & ES2024',
    description: 'Domina las nuevas features de JavaScript, patrones async, módulos y los frameworks del futuro.',
    categorySlug: 'tecnologia',
    difficulty: Difficulty.INTERMEDIO,
    mode: QuizMode.STANDARD,
    questionCount: 15,
    estimatedMinutes: 10,
    xpReward: 350,
    coinReward: 50,
    status: QuizStatus.PUBLISHED,
    isFeatured: true,
    playCount: 24500,
    avgRating: 4.9,
    ratingCount: 3200,
    tags: ['JavaScript', 'Frontend', 'WebDev'],
  },
  {
    code: 'ARCH-882',
    slug: 'microservices-patterns',
    title: 'Microservicios & Patrones Resilientes',
    description: 'Arquitecturas distribuidas, patrones Saga, Circuit Breaker y las decisiones reales de un Staff Engineer.',
    categorySlug: 'tecnologia',
    difficulty: Difficulty.EXPERTO,
    mode: QuizMode.STANDARD,
    questionCount: 20,
    estimatedMinutes: 18,
    xpReward: 500,
    coinReward: 75,
    status: QuizStatus.PUBLISHED,
    isFeatured: true,
    playCount: 18200,
    avgRating: 4.8,
    ratingCount: 1400,
    tags: ['Microservicios', 'Arquitectura', 'DistributedSystems'],
  },
  {
    code: 'PHYS-901',
    slug: 'blackholes-relativity',
    title: 'Agujeros Negros y Relatividad General',
    description: 'Horizontes de eventos, dilatación temporal, paradojas de la relatividad y el cosmos extremo.',
    categorySlug: 'ciencia',
    difficulty: Difficulty.DIFICIL,
    mode: QuizMode.STANDARD,
    questionCount: 12,
    estimatedMinutes: 8,
    xpReward: 400,
    coinReward: 60,
    status: QuizStatus.PUBLISHED,
    isFeatured: true,
    playCount: 39100,
    avgRating: 4.95,
    ratingCount: 5800,
    tags: ['Astronomía', 'Relatividad', 'Cosmos'],
  },
  {
    code: 'ALG-304',
    slug: 'graph-algorithms',
    title: 'Algoritmos y Estructuras de Grafos',
    description: 'Dijkstra, BFS, DFS, árboles balanceados y optimización combinatoria a nivel competitivo.',
    categorySlug: 'tecnologia',
    difficulty: Difficulty.EXPERTO,
    mode: QuizMode.STANDARD,
    questionCount: 25,
    estimatedMinutes: 25,
    xpReward: 600,
    coinReward: 100,
    status: QuizStatus.PUBLISHED,
    isFeatured: false,
    playCount: 6420,
    avgRating: 5.0,
    ratingCount: 4100,
    tags: ['Algoritmos', 'BigO', 'Grafos'],
  },
  {
    code: 'CIN-099',
    slug: '90s-cult-cinema',
    title: 'Cine de Culto de los 90s',
    description: 'Tarantino, Fincher, los Coen y las películas que definieron una década.',
    categorySlug: 'cine',
    difficulty: Difficulty.FACIL,
    mode: QuizMode.STANDARD,
    questionCount: 10,
    estimatedMinutes: 7,
    xpReward: 280,
    coinReward: 40,
    status: QuizStatus.PUBLISHED,
    isFeatured: false,
    playCount: 12400,
    avgRating: 4.6,
    ratingCount: 1200,
    tags: ['Cine', 'Retro', 'PopCulture'],
  },
  {
    code: 'HIS-441',
    slug: 'medieval-history',
    title: 'Historia Medieval: Reyes y Cruzadas',
    description: 'Europa feudal, la reconquista, las órdenes militares y los grandes conflictos del medievo.',
    categorySlug: 'historia',
    difficulty: Difficulty.INTERMEDIO,
    mode: QuizMode.STANDARD,
    questionCount: 18,
    estimatedMinutes: 14,
    xpReward: 400,
    coinReward: 50,
    status: QuizStatus.PUBLISHED,
    isFeatured: false,
    playCount: 9400,
    avgRating: 4.4,
    ratingCount: 890,
    tags: ['Historia', 'Europa', 'Monarquías'],
  },
];

// =============================================================
// ACHIEVEMENTS
// =============================================================

interface AchievementSeed {
  code: string;
  name: string;
  description: string;
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'MYTHIC' | 'LEGENDARY';
  level: number;
  ap: number;
  category: string;
  icon: string;
  rewards: { xp: number; coins: number; title?: string; frame?: string };
  criteria: Prisma.InputJsonValue;
  earnedByPercent: number;
}

const achievements: AchievementSeed[] = [
  {
    code: 'FIRST_QUIZ',
    name: 'Primer Paso',
    description: 'Completa tu primer quiz. Todo gran viaje comienza con un solo paso.',
    rarity: 'COMMON',
    level: 1,
    ap: 25,
    category: 'PROGRESSION',
    icon: 'play_circle',
    rewards: { xp: 100, coins: 20 },
    criteria: { type: 'QUIZZES_COMPLETED', target: 1 },
    earnedByPercent: 95,
  },
  {
    code: 'PERFECT_SCORE',
    name: 'Perfección Absoluta',
    description: 'Consigue un 100% de precisión en cualquier quiz.',
    rarity: 'EPIC',
    level: 2,
    ap: 150,
    category: 'MASTERY',
    icon: 'workspace_premium',
    rewards: { xp: 500, coins: 100, frame: 'gold' },
    criteria: { type: 'PERFECT_ATTEMPT', target: 1 },
    earnedByPercent: 8,
  },
  {
    code: 'STREAK_7',
    name: 'Racha de Fuego',
    description: 'Mantén una racha de 7 respuestas correctas consecutivas.',
    rarity: 'RARE',
    level: 1,
    ap: 75,
    category: 'SPEED',
    icon: 'local_fire_department',
    rewards: { xp: 250, coins: 50 },
    criteria: { type: 'BEST_STREAK', target: 7 },
    earnedByPercent: 32,
  },
  {
    code: 'STREAK_20',
    name: 'Imparable',
    description: 'Mantén una racha de 20 respuestas correctas consecutivas.',
    rarity: 'MYTHIC',
    level: 3,
    ap: 400,
    category: 'SPEED',
    icon: 'whatshot',
    rewards: { xp: 1500, coins: 400, frame: 'flame', title: 'Imparable' },
    criteria: { type: 'BEST_STREAK', target: 20 },
    earnedByPercent: 2,
  },
  {
    code: 'SPEED_DEMON',
    name: 'Velocidad Sónica',
    description: 'Responde 10 preguntas en promedio en menos de 4 segundos.',
    rarity: 'LEGENDARY',
    level: 4,
    ap: 500,
    category: 'SPEED',
    icon: 'bolt',
    rewards: { xp: 2000, coins: 500, title: 'Velocista' },
    criteria: { type: 'AVG_TIME', target: 4 },
    earnedByPercent: 1,
  },
  {
    code: 'SCHOLAR_10',
    name: 'Erudito',
    description: 'Completa 10 quizzes en total.',
    rarity: 'RARE',
    level: 2,
    ap: 100,
    category: 'PROGRESSION',
    icon: 'school',
    rewards: { xp: 500, coins: 75 },
    criteria: { type: 'QUIZZES_COMPLETED', target: 10 },
    earnedByPercent: 20,
  },
  {
    code: 'LEVEL_10',
    name: 'Veterano',
    description: 'Alcanza el nivel 10.',
    rarity: 'EPIC',
    level: 3,
    ap: 250,
    category: 'PROGRESSION',
    icon: 'military_tech',
    rewards: { xp: 800, coins: 200, frame: 'veteran' },
    criteria: { type: 'LEVEL', target: 10 },
    earnedByPercent: 12,
  },
  {
    code: 'NIGHT_OWL',
    name: 'Búho Nocturno',
    description: 'Completa un quiz en horario nocturno.',
    rarity: 'RARE',
    level: 1,
    ap: 60,
    category: 'SECRETS',
    icon: 'nightlight',
    rewards: { xp: 200, coins: 40 },
    criteria: { type: 'TIME_WINDOW', from: 2, to: 5 },
    earnedByPercent: 4,
  },
  {
    code: 'POLYMATH',
    name: 'Polímata',
    description: 'Completa al menos 1 quiz en 5 categorías diferentes.',
    rarity: 'EPIC',
    level: 3,
    ap: 300,
    category: 'MASTERY',
    icon: 'auto_stories',
    rewards: { xp: 1000, coins: 250, frame: 'cosmic' },
    criteria: { type: 'CATEGORIES_PLAYED', target: 5 },
    earnedByPercent: 6,
  },
];

async function seedAchievements() {
  console.log('\n🌱 Seed de achievements...');
  for (const a of achievements) {
    await prisma.achievement.upsert({
      where: { code: a.code },
      update: {
        name: a.name,
        description: a.description,
        rarity: a.rarity,
        level: a.level,
        ap: a.ap,
        category: a.category,
        icon: a.icon,
        rewards: a.rewards,
        criteria: a.criteria,
        earnedByPercent: a.earnedByPercent,
      },
      create: {
        code: a.code,
        name: a.name,
        description: a.description,
        rarity: a.rarity,
        level: a.level,
        ap: a.ap,
        category: a.category,
        icon: a.icon,
        rewards: a.rewards,
        criteria: a.criteria,
        earnedByPercent: a.earnedByPercent,
      },
    });
    console.log(`  ✓ [${a.rarity}] ${a.name}`);
  }
}


async function seedCategories() {
  console.log('🌱 Seed de categorías...');
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    console.log(`  ✓ ${cat.name}`);
  }
}

async function seedSystemAuthor() {
  console.log('\n👤 Asegurando autor sistema...');
  const existing = await prisma.user.findUnique({
    where: { email: 'system@quizpulse.dev' },
  });
  if (existing) {
    console.log(`  ✓ Autor existe: ${existing.username}`);
    return existing;
  }
  const author = await prisma.user.create({
    data: {
      email: 'system@quizpulse.dev',
      username: 'quizpulse_system',
      displayName: 'QuizPulse System',
      role: Role.SUPERUSER,
      isVerified: true,
      passwordHash: null,
    },
  });
  console.log(`  ✓ Autor creado: ${author.username}`);
  return author;
}

async function seedQuizzes(authorId: string) {
  console.log('\n🌱 Seed de quizzes...');
  for (const q of quizzes) {
    const { categorySlug, tags, ...quizData } = q;

    const category = await prisma.category.findUnique({
      where: { slug: categorySlug },
    });

    if (!category) {
      console.warn(`  ⚠️  Categoría "${categorySlug}" no existe, saltando ${q.code}`);
      continue;
    }

    const quiz = await prisma.quiz.upsert({
      where: { code: q.code },
      update: {
        ...quizData,
        categoryId: category.id,
      },
      create: {
        ...quizData,
        categoryId: category.id,
        authorId,
        publishedAt: new Date(),
      },
    });

    // Recrear tags
    await prisma.quizTag.deleteMany({ where: { quizId: quiz.id } });
    for (const tagName of tags) {
      const tag = await prisma.tag.upsert({
        where: { name: tagName },
        update: {},
        create: { name: tagName },
      });
      await prisma.quizTag.create({
        data: { quizId: quiz.id, tagId: tag.id },
      });
    }

    console.log(`  ✓ [${q.code}] ${q.title}`);
  }
}

async function main() {
  console.log('🚀 Iniciando seed completo...\n');

  await seedCategories();
  const author = await seedSystemAuthor();
  await seedQuizzes(author.id);
  await seedQuestions(author.id);
  await seedAchievements();

  const catCount = await prisma.category.count();
  const quizCount = await prisma.quiz.count();
  const questionCount = await prisma.question.count();
  const optionCount = await prisma.questionOption.count();

  console.log(`\n✅ Seed completado:`);
  console.log(`   Categorías:  ${catCount}`);
  console.log(`   Quizzes:     ${quizCount}`);
  console.log(`   Preguntas:   ${questionCount}`);
  console.log(`   Opciones:    ${optionCount}`);
  console.log(`   Achievements: ${await prisma.achievement.count()}`);
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

// =============================================================
// PREGUNTAS
// =============================================================

interface OptionSeed {
  label: 'A' | 'B' | 'C' | 'D';
  text: string;
  isCorrect: boolean;
  explanation?: string;
}

interface QuestionSeed {
  code: string;
  type: 'MCQ_4' | 'TRUE_FALSE' | 'CODE_SNIPPET';
  prompt: string;
  explanation: string;
  difficulty: Difficulty;
  codeBlockLanguage?: string;
  codeBlockContent?: string;
  options: OptionSeed[];
}

interface QuizQuestionsSeed {
  quizCode: string;
  questions: QuestionSeed[];
}

const quizQuestions: QuizQuestionsSeed[] = [
  {
    quizCode: 'JS-2024-MOD',
    questions: [
      {
        code: 'JS-Q-001',
        type: 'MCQ_4',
        prompt: '¿Cuál es la diferencia principal entre `let` y `const` en JavaScript moderno?',
        explanation: '`const` impide la reasignación del binding, pero el objeto referenciado puede mutar. `let` permite reasignar.',
        difficulty: Difficulty.INTERMEDIO,
        options: [
          { label: 'A', text: '`const` no permite mutación del objeto referenciado', isCorrect: false },
          { label: 'B', text: '`const` impide reasignar el binding, pero el objeto puede mutar', isCorrect: true },
          { label: 'C', text: 'Son idénticos, solo cambia el scope', isCorrect: false },
          { label: 'D', text: '`let` solo funciona en módulos ES6', isCorrect: false },
        ],
      },
      {
        code: 'JS-Q-002',
        type: 'MCQ_4',
        prompt: '¿Qué retorna `[1,2,3].map(x => x * 2).filter(x => x > 3)`?',
        explanation: 'map produce [2,4,6], luego filter deja solo [4,6].',
        difficulty: Difficulty.PRINCIPIANTE,
        options: [
          { label: 'A', text: '[2, 4, 6]', isCorrect: false },
          { label: 'B', text: '[4, 6]', isCorrect: true },
          { label: 'C', text: '[2, 4]', isCorrect: false },
          { label: 'D', text: '[]', isCorrect: false },
        ],
      },
      {
        code: 'JS-Q-003',
        type: 'MCQ_4',
        prompt: '¿Cuál de estas opciones describe mejor `Promise.allSettled()`?',
        explanation: 'A diferencia de Promise.all, allSettled espera a que TODAS se resuelvan (o rechacen) y devuelve sus estados.',
        difficulty: Difficulty.INTERMEDIO,
        options: [
          { label: 'A', text: 'Falla si una promesa falla', isCorrect: false },
          { label: 'B', text: 'Devuelve solo las promesas exitosas', isCorrect: false },
          { label: 'C', text: 'Espera a todas y devuelve {status, value} o {status, reason}', isCorrect: true },
          { label: 'D', text: 'Cancela las promesas pendientes', isCorrect: false },
        ],
      },
      {
        code: 'JS-Q-004',
        type: 'MCQ_4',
        prompt: '¿Qué hace el operador `??` (nullish coalescing)?',
        explanation: 'Devuelve el operando derecho solo si el izquierdo es null o undefined (no para 0, "", false).',
        difficulty: Difficulty.PRINCIPIANTE,
        options: [
          { label: 'A', text: 'Igual que `||` pero más rápido', isCorrect: false },
          { label: 'B', text: 'Devuelve el derecho solo si el izquierdo es null/undefined', isCorrect: true },
          { label: 'C', text: 'Convierte a booleano', isCorrect: false },
          { label: 'D', text: 'Lanza error si el izquierdo es null', isCorrect: false },
        ],
      },
      {
        code: 'JS-Q-005',
        type: 'MCQ_4',
        prompt: 'En el context de módulos ES, ¿qué hace `export default`?',
        explanation: 'Exporta un valor único como default. Se importa sin llaves: `import X from "./mod"`.',
        difficulty: Difficulty.PRINCIPIANTE,
        options: [
          { label: 'A', text: 'Exporta un valor por defecto, importable sin llaves', isCorrect: true },
          { label: 'B', text: 'Exporta todos los miembros del módulo', isCorrect: false },
          { label: 'C', text: 'Solo funciona con CommonJS', isCorrect: false },
          { label: 'D', text: 'Ejecuta el código del módulo dos veces', isCorrect: false },
        ],
      },
    ],
  },
  {
    quizCode: 'ARCH-882',
    questions: [
      {
        code: 'ARCH-Q-001',
        type: 'MCQ_4',
        prompt: '¿Qué patrón usarías para evitar que un fallo en cascada tumbe varios microservicios?',
        explanation: 'Circuit Breaker abre el circuito tras N fallos, evitando llamadas repetidas a un servicio caído.',
        difficulty: Difficulty.EXPERTO,
        options: [
          { label: 'A', text: 'Saga con coreografía', isCorrect: false },
          { label: 'B', text: 'Circuit Breaker', isCorrect: true },
          { label: 'C', text: 'Two-Phase Commit', isCorrect: false },
          { label: 'D', text: 'Shared Database', isCorrect: false },
        ],
      },
      {
        code: 'ARCH-Q-002',
        type: 'MCQ_4',
        prompt: 'En el teorema CAP, cuando hay una partición de red (P), debes elegir entre:',
        explanation: 'CAP: bajo partición, el trade-off real es Consistencia vs Disponibilidad. P no es opcional en redes asíncronas.',
        difficulty: Difficulty.EXPERTO,
        options: [
          { label: 'A', text: 'Consistencia vs Disponibilidad', isCorrect: true },
          { label: 'B', text: 'Latencia vs Throughput', isCorrect: false },
          { label: 'C', text: 'Durabilidad vs Atomicidad', isCorrect: false },
          { label: 'D', text: 'Vertical vs Horizontal scaling', isCorrect: false },
        ],
      },
      {
        code: 'ARCH-Q-003',
        type: 'MCQ_4',
        prompt: '¿Cuál es la principal ventaja del patrón Saga frente a 2PC en microservicios?',
        explanation: 'Saga usa compensaciones eventuales en vez de bloqueo distribuido, evitando el cuello de botella y el acoplamiento de 2PC.',
        difficulty: Difficulty.EXPERTO,
        options: [
          { label: 'A', text: 'Garantiza ACID completo', isCorrect: false },
          { label: 'B', text: 'Evita bloqueo distribuido usando compensaciones', isCorrect: true },
          { label: 'C', text: 'Es más rápido en todos los casos', isCorrect: false },
          { label: 'D', text: 'No requiere eventos', isCorrect: false },
        ],
      },
      {
        code: 'ARCH-Q-004',
        type: 'MCQ_4',
        prompt: '¿Qué responsabilidad tiene un API Gateway?',
        explanation: 'El Gateway centraliza auth, rate limiting, routing y agregación de respuestas. No implementa lógica de dominio.',
        difficulty: Difficulty.INTERMEDIO,
        options: [
          { label: 'A', text: 'Implementar la lógica de cada microservicio', isCorrect: false },
          { label: 'B', text: 'Centralizar auth, rate limiting y routing', isCorrect: true },
          { label: 'C', text: 'Almacenar la base de datos principal', isCorrect: false },
          { label: 'D', text: 'Reemplazar el message broker', isCorrect: false },
        ],
      },
      {
        code: 'ARCH-Q-005',
        type: 'MCQ_4',
        prompt: '¿Cuál es un antipatrón común en microservicios?',
        explanation: 'Shared Database acopla servicios a nivel de esquema, impide evolución independiente y rompe el principio de bounded context.',
        difficulty: Difficulty.INTERMEDIO,
        options: [
          { label: 'A', text: 'Usar contratos versionados', isCorrect: false },
          { label: 'B', text: 'Compartir una única base de datos entre servicios', isCorrect: true },
          { label: 'C', text: 'Aplicar idempotencia en consumidores', isCorrect: false },
          { label: 'D', text: 'Usar circuit breakers', isCorrect: false },
        ],
      },
    ],
  },
  {
    quizCode: 'PHYS-901',
    questions: [
      {
        code: 'PHYS-Q-001',
        type: 'MCQ_4',
        prompt: '¿Qué es el horizonte de eventos de un agujero negro?',
        explanation: 'Es la frontera a partir de la cual la velocidad de escape supera c, por lo que ni la luz puede escapar.',
        difficulty: Difficulty.DIFICIL,
        options: [
          { label: 'A', text: 'La superficie de la estrella colapsada', isCorrect: false },
          { label: 'B', text: 'La frontera donde la velocidad de escape = c', isCorrect: true },
          { label: 'C', text: 'El disco de acreción', isCorrect: false },
          { label: 'D', text: 'La singularidad central', isCorrect: false },
        ],
      },
      {
        code: 'PHYS-Q-002',
        type: 'MCQ_4',
        prompt: '¿Qué predice la relatividad general sobre el tiempo cerca de un campo gravitatorio intenso?',
        explanation: 'La dilatación gravitacional del tiempo: relojes más cerca de la masa corren más lentos respecto a observadores lejanos.',
        difficulty: Difficulty.DIFICIL,
        options: [
          { label: 'A', text: 'El tiempo corre más rápido', isCorrect: false },
          { label: 'B', text: 'El tiempo corre más lento', isCorrect: true },
          { label: 'C', text: 'El tiempo no se ve afectado', isCorrect: false },
          { label: 'D', text: 'El tiempo se detiene siempre', isCorrect: false },
        ],
      },
      {
        code: 'PHYS-Q-003',
        type: 'MCQ_4',
        prompt: '¿Cuál es la diferencia entre un agujero negro de Schwarzschild y uno de Kerr?',
        explanation: 'Schwarzschild: sin rotación, sin carga. Kerr: con momento angular (rotación).',
        difficulty: Difficulty.EXPERTO,
        options: [
          { label: 'A', text: 'Kerr tiene rotación, Schwarzschild no', isCorrect: true },
          { label: 'B', text: 'Schwarzschild tiene carga eléctrica', isCorrect: false },
          { label: 'C', text: 'Kerr no tiene horizonte de eventos', isCorrect: false },
          { label: 'D', text: 'Son idénticos', isCorrect: false },
        ],
      },
      {
        code: 'PHYS-Q-004',
        type: 'MCQ_4',
        prompt: '¿Qué es la radiación de Hawking?',
        explanation: 'Emisión térmica predicha por Hawking: pares partícula-antipartícula virtuales cerca del horizonte, donde una escapa.',
        difficulty: Difficulty.DIFICIL,
        options: [
          { label: 'A', text: 'Radiación emitida por el disco de acreción', isCorrect: false },
          { label: 'B', text: 'Emisión térmica predicha por Hawking cerca del horizonte', isCorrect: true },
          { label: 'C', text: 'Radiación de los jets relativistas', isCorrect: false },
          { label: 'D', text: 'Radiación CMB remanente', isCorrect: false },
        ],
      },
      {
        code: 'PHYS-Q-005',
        type: 'MCQ_4',
        prompt: '¿Qué es la paradoja de la información en agujeros negros?',
        explanation: 'La tensión entre la mecánica cuántica (información se conserva) y la relatividad general (agujero negro evapora y la info se pierde).',
        difficulty: Difficulty.MAESTRO,
        options: [
          { label: 'A', text: 'Falta de información sobre su masa', isCorrect: false },
          { label: 'B', text: 'Conflicto entre conservación cuántica y evaporación', isCorrect: true },
          { label: 'C', text: 'Imposibilidad de medir su spin', isCorrect: false },
          { label: 'D', text: 'No se puede calcular su temperatura', isCorrect: false },
        ],
      },
    ],
  },
  {
    quizCode: 'ALG-304',
    questions: [
      {
        code: 'ALG-Q-001',
        type: 'MCQ_4',
        prompt: '¿Cuál es la complejidad temporal de búsqueda en un Red-Black Tree balanceado?',
        explanation: 'Un Red-Black Tree está balanceado: operaciones O(log n) en peor caso.',
        difficulty: Difficulty.EXPERTO,
        options: [
          { label: 'A', text: 'O(1)', isCorrect: false },
          { label: 'B', text: 'O(log n)', isCorrect: true },
          { label: 'C', text: 'O(n)', isCorrect: false },
          { label: 'D', text: 'O(n log n)', isCorrect: false },
        ],
      },
      {
        code: 'ALG-Q-002',
        type: 'MCQ_4',
        prompt: '¿Cuál es la diferencia entre BFS y DFS en grafos?',
        explanation: 'BFS explora por niveles (cola), DFS por ramas (pila/recursión).',
        difficulty: Difficulty.INTERMEDIO,
        options: [
          { label: 'A', text: 'BFS por niveles, DFS por ramas', isCorrect: true },
          { label: 'B', text: 'BFS solo funciona en árboles', isCorrect: false },
          { label: 'C', text: 'DFS es siempre más rápido', isCorrect: false },
          { label: 'D', text: 'Son idénticos en complejidad', isCorrect: false },
        ],
      },
      {
        code: 'ALG-Q-003',
        type: 'MCQ_4',
        prompt: '¿Qué algoritmo encuentra el camino más corto desde un nodo fuente con pesos no negativos?',
        explanation: 'Dijkstra con heap binario: O((V+E) log V). No funciona con pesos negativos (para eso Bellman-Ford).',
        difficulty: Difficulty.EXPERTO,
        options: [
          { label: 'A', text: 'Dijkstra', isCorrect: true },
          { label: 'B', text: 'Floyd-Warshall', isCorrect: false },
          { label: 'C', text: 'Kruskal', isCorrect: false },
          { label: 'D', text: 'Prim', isCorrect: false },
        ],
      },
      {
        code: 'ALG-Q-004',
        type: 'MCQ_4',
        prompt: '¿Cuándo usarías un Min-Heap en vez de un array ordenado?',
        explanation: 'El Min-Heap da O(1) access al mínimo y O(log n) insert/delete. Ideal para colas de prioridad dinámicas.',
        difficulty: Difficulty.EXPERTO,
        options: [
          { label: 'A', text: 'Cuando necesitas acceso aleatorio', isCorrect: false },
          { label: 'B', text: 'Cuando necesitas el mínimo con inserciones frecuentes', isCorrect: true },
          { label: 'C', text: 'Cuando necesitas búsqueda binaria', isCorrect: false },
          { label: 'D', text: 'Siempre es más rápido', isCorrect: false },
        ],
      },
      {
        code: 'ALG-Q-005',
        type: 'MCQ_4',
        prompt: '¿Qué problema resuelve el algoritmo de Union-Find (Disjoint Set)?',
        explanation: 'Detecta ciclos en grafos y responde conectividad dinámica con casi O(1) amortizado.',
        difficulty: Difficulty.EXPERTO,
        options: [
          { label: 'A', text: 'Detecta ciclos y conectividad', isCorrect: true },
          { label: 'B', text: 'Ordena arrays', isCorrect: false },
          { label: 'C', text: 'Calcula caminos más cortos', isCorrect: false },
          { label: 'D', text: 'Balancea árboles binarios', isCorrect: false },
        ],
      },
    ],
  },
  {
    quizCode: 'CIN-099',
    questions: [
      {
        code: 'CIN-Q-001',
        type: 'MCQ_4',
        prompt: '¿Quién dirigió "Pulp Fiction" (1994)?',
        explanation: 'Quentin Tarantino, ganadora de la Palma de Oro en Cannes.',
        difficulty: Difficulty.FACIL,
        options: [
          { label: 'A', text: 'Martin Scorsese', isCorrect: false },
          { label: 'B', text: 'Quentin Tarantino', isCorrect: true },
          { label: 'C', text: 'David Fincher', isCorrect: false },
          { label: 'D', text: 'Coen Brothers', isCorrect: false },
        ],
      },
      {
        code: 'CIN-Q-002',
        type: 'MCQ_4',
        prompt: '¿Qué película de 1999 popularizó el concepto de "realidad simulada" con pastilla roja/azul?',
        explanation: 'The Matrix (1999), de las hermanas Wachowski.',
        difficulty: Difficulty.FACIL,
        options: [
          { label: 'A', text: 'Fight Club', isCorrect: false },
          { label: 'B', text: 'The Matrix', isCorrect: true },
          { label: 'C', text: 'The Sixth Sense', isCorrect: false },
          { label: 'D', text: 'Eyes Wide Shut', isCorrect: false },
        ],
      },
      {
        code: 'CIN-Q-003',
        type: 'MCQ_4',
        prompt: '¿Quién protagonizó "Forrest Gump" (1994)?',
        explanation: 'Tom Hanks, ganador del Oscar por el papel.',
        difficulty: Difficulty.FACIL,
        options: [
          { label: 'A', text: 'Tom Hanks', isCorrect: true },
          { label: 'B', text: 'Kevin Costner', isCorrect: false },
          { label: 'C', text: 'Robin Williams', isCorrect: false },
          { label: 'D', text: 'Bill Murray', isCorrect: false },
        ],
      },
      {
        code: 'CIN-Q-004',
        type: 'MCQ_4',
        prompt: '¿Qué película ganó el Oscar a Mejor Película en 1995 (ceremonia de 1994)?',
        explanation: 'Schindler\'s List (Spielberg) ganó Mejor Película en 1994. Forrest Gump ganó en 1995.',
        difficulty: Difficulty.INTERMEDIO,
        options: [
          { label: 'A', text: 'Schindler\'s List', isCorrect: true },
          { label: 'B', text: 'Forrest Gump', isCorrect: false },
          { label: 'C', text: 'Pulp Fiction', isCorrect: false },
          { label: 'D', text: 'The Shawshank Redemption', isCorrect: false },
        ],
      },
      {
        code: 'CIN-Q-005',
        type: 'MCQ_4',
        prompt: '¿Quién dirigió "The Big Lebowski" (1998)?',
        explanation: 'Coen Brothers (Joel & Ethan), con Jeff Bridges como "The Dude".',
        difficulty: Difficulty.INTERMEDIO,
        options: [
          { label: 'A', text: 'Quentin Tarantino', isCorrect: false },
          { label: 'B', text: 'Coen Brothers', isCorrect: true },
          { label: 'C', text: 'David Fincher', isCorrect: false },
          { label: 'D', text: 'Paul Thomas Anderson', isCorrect: false },
        ],
      },
    ],
  },
  {
    quizCode: 'HIS-441',
    questions: [
      {
        code: 'HIS-Q-001',
        type: 'MCQ_4',
        prompt: '¿En qué año cayó el Imperio Romano de Occidente?',
        explanation: '476 d.C., cuando Odoacro depuso a Rómulo Augústulo.',
        difficulty: Difficulty.INTERMEDIO,
        options: [
          { label: 'A', text: '395 d.C.', isCorrect: false },
          { label: 'B', text: '476 d.C.', isCorrect: true },
          { label: 'C', text: '800 d.C.', isCorrect: false },
          { label: 'D', text: '1453 d.C.', isCorrect: false },
        ],
      },
      {
        code: 'HIS-Q-002',
        type: 'MCQ_4',
        prompt: '¿Qué conflicto religioso-militar duró aproximadamente 200 años entre cristianos y musulmanes por Tierra Santa?',
        explanation: 'Las Cruzadas (1096-1291), aunque con pausas largas, abarcan casi dos siglos.',
        difficulty: Difficulty.INTERMEDIO,
        options: [
          { label: 'A', text: 'Guerra de los Cien Años', isCorrect: false },
          { label: 'B', text: 'Las Cruzadas', isCorrect: true },
          { label: 'C', text: 'Reconquista', isCorrect: false },
          { label: 'D', text: 'Guerra de las Rosas', isCorrect: false },
        ],
      },
      {
        code: 'HIS-Q-003',
        type: 'MCQ_4',
        prompt: '¿Qué dinastía gobernó China durante el siglo XIII-XIV tras la conquista mongol?',
        explanation: 'Dinastía Yuan, fundada por Kublai Khan, nieto de Gengis Khan.',
        difficulty: Difficulty.EXPERTO,
        options: [
          { label: 'A', text: 'Dinastía Ming', isCorrect: false },
          { label: 'B', text: 'Dinastía Yuan', isCorrect: true },
          { label: 'C', text: 'Dinastía Qing', isCorrect: false },
          { label: 'D', text: 'Dinastía Tang', isCorrect: false },
        ],
      },
      {
        code: 'HIS-Q-004',
        type: 'MCQ_4',
        prompt: '¿Quién fue el primer emperador del Sacro Imperio Romano Germánico, coronado en 800 d.C.?',
        explanation: 'Carlomagno, coronado por el Papa León III el día de Navidad del 800.',
        difficulty: Difficulty.INTERMEDIO,
        options: [
          { label: 'A', text: 'Carlomagno', isCorrect: true },
          { label: 'B', text: 'Otón I', isCorrect: false },
          { label: 'C', text: 'Federico Barbarroja', isCorrect: false },
          { label: 'D', text: 'Carlos V', isCorrect: false },
        ],
      },
      {
        code: 'HIS-Q-005',
        type: 'MCQ_4',
        prompt: '¿En qué año terminó la Guerra de los Cien Años?',
        explanation: '1453, con la victoria francesa en Castillon, expulsando a los ingleses de casi todo el continente.',
        difficulty: Difficulty.EXPERTO,
        options: [
          { label: 'A', text: '1415', isCorrect: false },
          { label: 'B', text: '1429', isCorrect: false },
          { label: 'C', text: '1453', isCorrect: true },
          { label: 'D', text: '1492', isCorrect: false },
        ],
      },
    ],
  },
];

async function seedQuestions(authorId: string) {
  console.log('\n🌱 Seed de preguntas...');

  for (const group of quizQuestions) {
    const quiz = await prisma.quiz.findUnique({
      where: { code: group.quizCode },
    });

    if (!quiz) {
      console.warn(`  ⚠️  Quiz "${group.quizCode}" no existe, saltando`);
      continue;
    }

    let order = 0;
    for (const q of group.questions) {
      const { options, ...questionData } = q;

      const existing = await prisma.question.findUnique({
        where: { code: q.code },
      });

      let question;
      if (existing) {
        question = await prisma.question.update({
          where: { code: q.code },
          data: { ...questionData, authorId },
        });
        await prisma.questionOption.deleteMany({
          where: { questionId: question.id },
        });
      } else {
        question = await prisma.question.create({
          data: {
            ...questionData,
            authorId,
            options: {
              create: options.map((opt, idx) => ({
                label: opt.label,
                text: opt.text,
                isCorrect: opt.isCorrect,
                explanation: opt.explanation,
                order: idx,
              })),
            },
          },
        });
      }

      // Recrear opciones si es update (deleteMany arriba)
      if (existing) {
        await prisma.questionOption.createMany({
          data: options.map((opt, idx) => ({
            questionId: question.id,
            label: opt.label,
            text: opt.text,
            isCorrect: opt.isCorrect,
            explanation: opt.explanation,
            order: idx,
          })),
        });
      }

      // Asociar a quiz
      await prisma.quizQuestion.upsert({
        where: {
          quizId_questionId: { quizId: quiz.id, questionId: question.id },
        },
        update: { order },
        create: { quizId: quiz.id, questionId: question.id, order },
      });

      order++;
    }

    // Actualizar questionCount del quiz
    await prisma.quiz.update({
      where: { id: quiz.id },
      data: { questionCount: order },
    });

    console.log(`  ✓ ${group.quizCode}: ${group.questions.length} preguntas`);
  }
}