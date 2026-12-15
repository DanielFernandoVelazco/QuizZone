import { GameplayHeader } from '@/components/gameplay/gameplay-header';

export default function GameplayLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <GameplayHeader />
      <main className="w-full pt-16 bg-surface min-h-screen">
        {children}
      </main>
    </>
  );
}
