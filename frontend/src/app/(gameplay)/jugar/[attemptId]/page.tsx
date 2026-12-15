import { GameplayView } from '@/components/gameplay/gameplay-view';

export default function JugarPage({
  params,
}: {
  params: { attemptId: string };
}) {
  return <GameplayView attemptId={params.attemptId} />;
}
