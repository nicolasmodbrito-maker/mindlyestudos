import { redirect } from "next/navigation";
import { requirePanel } from "@/lib/auth";
import { listBookings, listServices } from "@/lib/data";
import { AdminShell } from "@/components/admin/shell";

export const dynamic = "force-dynamic";

async function loadShellData() {
  try {
    return await Promise.all([listServices(), listBookings({ from: new Date(), status: ["pending"] })]);
  } catch (err) {
    console.error("Painel: o banco de dados não respondeu", err);
    return null;
  }
}

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requirePanel();
  const data = await loadShellData();
  if (!data) redirect("/admin/configurar"); // mostra o que falta em vez de uma tela de erro
  const [services, pending] = data;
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
