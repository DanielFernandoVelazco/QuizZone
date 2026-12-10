import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8 gap-6">
      <Badge tone="tertiary">🎉 Frontend setup completado</Badge>
      <h1 className="text-display-lg-mobile md:text-display-lg text-center">
        Quiz<span className="text-primary">Pulse</span>
      </h1>
      <p className="text-body-lg text-on-surface-variant text-center max-w-lg">
        Next.js 14 + Tailwind + React Query + design system portado. Listo para
        pantallas reales.
      </p>
      <Card className="p-6 max-w-md w-full">
        <div className="flex flex-col gap-3">
          <Button variant="primary" size="lg" className="w-full">
            Botón primary
          </Button>
          <Button variant="secondary" size="lg" className="w-full">
            Botón secondary
          </Button>
          <Button variant="tertiary" size="lg" className="w-full">
            Botón tertiary
          </Button>
        </div>
      </Card>
    </main>
  );
}