import { AdminHeader } from '@/components/admin/admin-header';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AdminHeader />
      <main className="w-full pt-20 bg-surface min-h-screen">
        {children}
      </main>
    </>
  );
}
