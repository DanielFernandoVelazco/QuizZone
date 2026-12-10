import { AppFooter } from '@/components/layout/app-footer';
import { AppHeader } from '@/components/layout/app-header';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AppHeader />
      <main className="w-full pt-20 bg-surface min-h-[calc(100vh-140px)]">
        {children}
      </main>
      <AppFooter />
    </>
  );
}
