import Link from 'next/link';

interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string;
  color: string;
  popularity: number;
  difficultyDefault: string;
  tags: string[];
}

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/quizzes?category=${category.slug}`}
      className="group flex flex-col justify-between bg-surface-container-low hover:bg-surface-container transition-all duration-300 rounded-2xl p-space-lg relative overflow-hidden shadow-md hover:-translate-y-1"
    >
      <div className="absolute -top-10 -right-10 w-28 h-28 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-all" />

      <div className="flex flex-col gap-space-md relative z-10">
        <div className="flex items-start justify-between">
          <div className="w-14 h-14 rounded-2xl bg-surface-container-high flex items-center justify-center text-primary group-hover:scale-105 group-hover:bg-primary-container group-hover:text-on-primary-container transition-all shadow-md">
            <span className="material-symbols-outlined text-3xl">
              {category.icon}
            </span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="px-2.5 py-1 rounded-full bg-surface-container-highest text-secondary font-label-sm text-label-sm">
              {category.difficultyDefault}
            </span>
            <span className="font-caption text-caption text-outline">
              {category.popularity}% popular
            </span>
          </div>
        </div>

        <div>
          <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface group-hover:text-primary transition-colors">
            {category.name}
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 line-clamp-2">
            {category.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {category.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md bg-surface-container-high text-on-surface-variant font-caption text-caption"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-space-lg pt-space-sm relative z-10">
        <div className="w-full py-2.5 px-4 rounded-xl bg-surface-container-high group-hover:bg-primary group-hover:text-on-primary text-on-surface font-label-md text-label-md flex items-center justify-center gap-2 transition-all">
          <span>Explorar quizzes</span>
          <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">
            arrow_forward
          </span>
        </div>
      </div>
    </Link>
  );
}
