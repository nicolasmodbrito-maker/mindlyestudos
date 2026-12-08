import { requireAdmin } from "@/lib/auth";
import { listServices } from "@/lib/data";
import { PageHeader } from "@/components/admin/shell";
import { ServicesView } from "@/components/admin/services-view";

export const metadata = { title: "Serviços" };

export default async function ServicesPage() {
  await requireAdmin();
  const services = await listServices();
  return (
    <>
      <PageHeader
        title="Serviços"
        subtitle="O que aparece no agendamento online. Durações definem o tamanho de cada horário na agenda."
      />
      <ServicesView services={services} />
    </>
  );
}
