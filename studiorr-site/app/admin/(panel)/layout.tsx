import { requireAdmin } from "@/lib/auth";
import { listBookings, listServices } from "@/lib/data";
import { AdminShell } from "@/components/admin/shell";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [services, pending] = await Promise.all([
    listServices(),
    listBookings({ from: new Date(), status: ["pending"] }),
  ]);
  return (
    <AdminShell
      pendingCount={pending.length}
      services={services.map((s) => ({
        id: s.id,
        category: s.category,
        name: s.name,
        duration: s.duration_min,
        price: s.price_cents,
        active: s.active,
      }))}
    >
      {children}
    </AdminShell>
  );
}
