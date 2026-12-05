import { PrismaClient, Difficulty } from '@prisma/client';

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

const categories: CategorySeed[] = [
  {
    slug: 'ciencia',
    name: 'Ciencia & Naturaleza',
    description: 'Física cuántica, biología celular, astronomía y ecosistemas planetarios.',
    icon: 'science',
    color: 'primary',
    difficultyDefault: Difficulty.INTERMEDIO,
    tags: ['Física cuántica', 'Biología', 'Astronomía'],
    popularity: 98,
  },
  {
    slug: 'tecnologia',
    name: 'Tecnología & Dev',
    description: 'Python, JavaScript moderno, arquitecturas cloud y machine learning.',
    icon: 'terminal',
    color: 'secondary',
    difficultyDefault: Difficulty.EXPERTO,
    tags: ['Python', 'JavaScript', 'Arquitectura', 'IA'],
    popularity: 95,
  },
  {
    slug: 'historia',
    name: 'Historia & Mitología',
    description: 'Dinastías olvidadas, panteones grecorromanos y el convulso siglo XX.',
    icon: 'account_balance',
    color: 'tertiary',
    difficultyDefault: Difficulty.INTERMEDIO,
    tags: ['Civilizaciones', 'Siglo XX', 'Leyendas'],
    popularity: 92,
  },
  {
    slug: 'cine',
    name: 'Cine, TV & Cultura Pop',
    description: 'Clásicos del celuloide, sagas de anime y universos cinematográficos.',
    icon: 'movie_filter',
    color: 'primary',
    difficultyDefault: Difficulty.PRINCIPIANTE,
    tags: ['Películas', 'Anime', 'Streaming'],
    popularity: 94,
  },
  {
    slug: 'geografia',
    name: 'Geografía & Banderas',
    description: 'Banderas remotas, capitales mundiales, orografía y fronteras insólitas.',
    icon: 'public',
    color: 'secondary',
    difficultyDefault: Difficulty.INTERMEDIO,
    tags: ['Capitales', 'Maravillas', 'Cartografía'],
    popularity: 88,
  },
  {
    slug: 'musica',
    name: 'Música & Artes',
    description: 'Del barroco al rock progresivo, vanguardias pictóricas y arquitectura.',
    icon: 'palette',
    color: 'primary',
    difficultyDefault: Difficulty.INTERMEDIO,
    tags: ['Rock clásico', 'Compositores', 'Pintura'],
    popularity: 89,
  },
  {
    slug: 'videojuegos',
    name: 'Videojuegos & Gaming',
    description: 'Arcades de los 80s, narrativa RPG, Esports y secretos de la industria.',
    icon: 'sports_esports',
    color: 'tertiary',
    difficultyDefault: Difficulty.PRINCIPIANTE,
    tags: ['Historia del gaming', 'Esports', 'Lore'],
    popularity: 97,
  },
  {
    slug: 'matematicas',
    name: 'Matemáticas & Lógica',
    description: 'Acertijos deductivos, paradojas, velocidad de cálculo y patrones.',
    icon: 'psychology',
    color: 'error',
    difficultyDefault: Difficulty.MAESTRO,
    tags: ['Acertijos', 'Cálculo mental', 'Series'],
    popularity: 85,
  },
];

async function main() {
  console.log('🌱 Iniciando seed de categorías...');

  for (const cat of categories) {
    const existing = await prisma.category.findUnique({
      where: { slug: cat.slug },
    });

    if (existing) {
      await prisma.category.update({
        where: { slug: cat.slug },
        data: cat,
      });
      console.log(`  ↻ Actualizada: ${cat.name}`);
    } else {
      await prisma.category.create({ data: cat });
      console.log(`  ✓ Creada: ${cat.name}`);
    }
  }

  const total = await prisma.category.count();
  console.log(`\n✅ Seed completado. Total de categorías: ${total}`);
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
