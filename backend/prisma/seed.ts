import { PrismaClient, Difficulty, QuizMode, QuizStatus, Role } from '@prisma/client';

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

  const catCount = await prisma.category.count();
  const quizCount = await prisma.quiz.count();
  const tagCount = await prisma.tag.count();

  console.log(`\n✅ Seed completado:`);
  console.log(`   Categorías: ${catCount}`);
  console.log(`   Quizzes:    ${quizCount}`);
  console.log(`   Tags:       ${tagCount}`);
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });