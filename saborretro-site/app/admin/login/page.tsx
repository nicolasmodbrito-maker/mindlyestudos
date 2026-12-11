import { redirect } from "next/navigation";
import { FormLogin } from "@/components/admin/form-login";
import { dicaSenha, modoDados } from "@/lib/server/ambiente";
import { estaLogado } from "@/lib/server/auth";

export const metadata = { title: "Entrar no painel" };

export default async function PaginaLogin({ searchParams }: { searchParams: Promise<{ voltar?: string | string[] }> }) {
  if (await estaLogado()) redirect("/admin");
  const { voltar } = await searchParams;
  return <FormLogin dica={dicaSenha()} demo={modoDados() === "demo"} voltar={typeof voltar === "string" ? voltar : ""} />;
}
