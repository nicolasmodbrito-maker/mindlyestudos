import { Search } from "lucide-react";
import { requirePanel } from "@/lib/auth";
import { listCustomers } from "@/lib/data";
import { PageHeader } from "@/components/admin/shell";
import { CustomersView } from "@/components/admin/customers-view";

export const metadata = { title: "Clientes" };

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePanel();
  const sp = await searchParams;
  const q = typeof sp.q === "string" && sp.q.trim() ? sp.q.trim().slice(0, 60) : undefined;
  const customers = await listCustomers(q);
  return (
    <>
      <PageHeader
        title="Clientes"
        subtitle={`${customers.length} ${customers.length === 1 ? "cliente" : "clientes"}${q ? ` para “${q}”` : ""}`}
        actions={
          <form className="relative w-full sm:w-80" action="/admin/clientes">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-taupe" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Buscar por nome ou telefone"
              className="h-10 w-full rounded-full border border-espresso/12 bg-[#fffdfb] pr-4 pl-10 text-sm outline-none focus:border-gold"
            />
          </form>
        }
      />
      <CustomersView customers={customers} />
    </>
  );
}
