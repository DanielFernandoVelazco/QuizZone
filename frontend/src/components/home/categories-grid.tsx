import Link from 'next/link';

interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string;
  color: string;
  popularity: number;
}

export function CategoriesGrid({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="w-full px-margin py-space-xl">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-space-sm mb-space-lg">
          <div>
            <div className="font-label-sm text-label-sm text-primary uppercase tracking-widest mb-1 font-bold">
              Domina Tu Especialidad
            </div>
            <h2 className="text-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">
              Categorías Populares
            </h2>
          </div>
          <Link
            href="/categorias"
            className="font-label-md text-label-md text-primary hover:text-primary-container flex items-center gap-1 group"
          >
            <span>Ver todas las categorías</span>
            <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">
              arrow_forward
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-space-md">
          {categories.slice(0, 6).map((c) => (
            <Link
              key={c.id}
              href={`/categorias/${c.slug}`}
              className="group relative rounded-2xl bg-surface-container p-6 hover:bg-surface-container-high transition-all duration-300 shadow-md hover:-translate-y-1 cursor-pointer overflow-hidden"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl bg-primary-container/20 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-3xl">
                    {c.icon}
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-surface-container-highest text-secondary font-label-sm text-label-sm">
                  {c.popularity}% Popular
                </span>
              </div>
              <h3 className="text-headline-sm text-on-surface font-bold mb-1">
                {c.name}
              </h3>
              <p className="text-body-sm text-on-surface-variant mb-4 line-clamp-2">
                {c.description}
              </p>
              <div className="flex items-center justify-between font-caption text-caption text-outline">
                <span>Popularidad: {c.popularity}%</span>
                <span className="text-primary font-semibold flex items-center gap-0.5">
                  Explorar
                  <span className="material-symbols-outlined text-sm">
                    chevron_right
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
