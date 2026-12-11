"use client";

import { useRouter } from "next/navigation";
import { startTransition } from "react";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f6f1ec] px-6 text-espresso">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-4xl font-light">Algo não carregou</h1>
        <p className="mt-3 text-cocoa">Pode ter sido a internet ou o banco de dados demorando para acordar. Tente de novo.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => startTransition(() => { router.refresh(); reset(); })}
            className="h-12 cursor-pointer rounded-full bg-espresso px-7 font-semibold text-ivory hover:bg-cocoa"
          >
            Tentar de novo
          </button>
          <a href="/admin/configurar" className="inline-flex h-12 items-center rounded-full px-5 text-sm text-taupe hover:text-espresso">
            Ver o banco de dados
          </a>
        </div>
      </div>
    </main>
  );
}
