import { DetalhePedido } from "@/components/admin/detalhe";

export default async function PaginaPedido({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetalhePedido id={decodeURIComponent(id)} />;
}
