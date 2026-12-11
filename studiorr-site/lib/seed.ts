import "server-only";
import type { Executor } from "./db";
import { DEFAULT_SETTINGS } from "./settings-defaults";

/**
 * Catálogo inicial. A duração é uma estimativa para montar a agenda:
 * ajuste em /admin/servicos. Preços ficam vazios até a Renata preencher.
 */
export const SEED_SERVICES: { category: string; name: string; description: string; duration: number }[] = [
  // Unhas & Alongamentos
  { category: "Unhas & Alongamentos", name: "Alongamento em gel", description: "Unhas longas, naturais e resistentes, modeladas sob medida para o seu formato.", duration: 150 },
  { category: "Unhas & Alongamentos", name: "Manutenção de alongamento", description: "Recomendada a cada 15 a 20 dias para manter o alongamento impecável.", duration: 90 },
  { category: "Unhas & Alongamentos", name: "Esmaltação em gel", description: "Brilho intenso e duração muito maior que a do esmalte comum.", duration: 60 },
  { category: "Unhas & Alongamentos", name: "Unhas decoradas", description: "Nail art feita à mão: francesinhas, glitter, desenhos e unitárias.", duration: 90 },
  { category: "Unhas & Alongamentos", name: "Manicure", description: "Cutilagem caprichada e esmaltação clássica.", duration: 45 },
  { category: "Unhas & Alongamentos", name: "Pedicure", description: "Pés bem cuidados, cutilagem e esmaltação.", duration: 60 },
  { category: "Unhas & Alongamentos", name: "Manicure e pedicure", description: "Mãos e pés no mesmo horário.", duration: 90 },
  // Sobrancelhas
  { category: "Sobrancelhas", name: "Design de sobrancelhas", description: "Design personalizado que valoriza o formato do seu rosto.", duration: 40 },
  { category: "Sobrancelhas", name: "Brow lamination", description: "Fios alinhados e volume com efeito natural e duradouro.", duration: 60 },
  { category: "Sobrancelhas", name: "Design com henna", description: "Preenchimento e definição com henna.", duration: 50 },
  // Estética facial & cabelos
  { category: "Estética Facial & Cabelos", name: "Limpeza de pele profissional", description: "Pele limpa, renovada e preparada para o skincare.", duration: 90 },
  { category: "Estética Facial & Cabelos", name: "Protocolo de skincare", description: "Tratamento facial pensado para a necessidade da sua pele.", duration: 60 },
  { category: "Estética Facial & Cabelos", name: "Preparação pré-evento", description: "Pele, unhas e sobrancelhas prontas para o grande dia.", duration: 90 },
  { category: "Estética Facial & Cabelos", name: "Maquiagem profissional", description: "Make sob medida para eventos e ocasiões especiais.", duration: 60 },
  { category: "Estética Facial & Cabelos", name: "Alongamento de cílios", description: "Olhar marcante com aplicação fio a fio.", duration: 120 },
  { category: "Estética Facial & Cabelos", name: "Corte de cabelo", description: "Corte feito com atenção ao seu estilo.", duration: 60 },
  { category: "Estética Facial & Cabelos", name: "Penteado", description: "Penteados para festas, formaturas e casamentos.", duration: 60 },
  // Bem-estar
  { category: "Bem-estar", name: "Spa dos pés", description: "Esfoliação, hidratação profunda e um momento só seu.", duration: 60 },
  { category: "Bem-estar", name: "Reflexologia podal", description: "Massagem terapêutica nos pontos reflexos dos pés.", duration: 45 },
  { category: "Bem-estar", name: "Ozonioterapia para mãos e pés", description: "Cuidado complementar para unhas e pele de mãos e pés.", duration: 45 },
  { category: "Bem-estar", name: "Velaterapia com óleo de cupuaçu", description: "A massagem queridinha das clientes, com óleo de cupuaçu.", duration: 40 },
  { category: "Bem-estar", name: "Massagem relaxante", description: "Alívio de tensões e relaxamento profundo.", duration: 60 },
  // Depilação
  { category: "Depilação", name: "Depilação", description: "Informe as áreas desejadas na observação do agendamento.", duration: 45 },
];

export async function seedIfEmpty(db: Executor) {
  // Um só comando (uma transação) com trava: se dois servidores ligarem juntos, os serviços não duplicam.
  const lit = (v: string) => `'${v.replace(/'/g, "''")}'`;
  const rows = SEED_SERVICES.map(
    (s, i) => `(${lit(s.category)}, ${lit(s.name)}, ${lit(s.description)}, ${Math.round(s.duration)}, ${i})`,
  ).join(",\n");
  await db.exec(`SELECT pg_advisory_xact_lock(727201);
INSERT INTO services (category, name, description, duration_min, sort)
SELECT v.category, v.name, v.description, v.duration_min, v.sort
FROM (VALUES ${rows}) AS v(category, name, description, duration_min, sort)
WHERE NOT EXISTS (SELECT 1 FROM services);`);
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await db.query("INSERT INTO settings (key, value) VALUES ($1, $2::jsonb) ON CONFLICT (key) DO NOTHING", [
      key,
      JSON.stringify(value),
    ]);
  }
}
