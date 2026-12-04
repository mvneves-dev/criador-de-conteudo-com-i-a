import { useState, type ReactNode } from "react";

type Props = { onConfirmar: () => void; titulo?: string; children: ReactNode; desabilitado?: boolean };

export default function ConfirmarBotao({ onConfirmar, titulo = "Apagar", children, desabilitado }: Props) {
  const [pedindo, setPedindo] = useState(false);
  if (!pedindo)
    return (
      <button
        type="button"
        title={titulo}
        aria-label={titulo}
        disabled={desabilitado}
        onClick={() => setPedindo(true)}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-neutral-700 text-neutral-300 hover:text-red-300 disabled:opacity-40"
      >
        {children}
      </button>
    );
  return (
    <span className="inline-flex items-center gap-1">
      <button
        type="button"
        onClick={() => {
          setPedindo(false);
          onConfirmar();
        }}
        className="min-h-11 rounded-lg bg-red-500 px-3 text-sm font-medium text-white"
      >
        Apagar
      </button>
      <button
        type="button"
        onClick={() => setPedindo(false)}
        className="min-h-11 rounded-lg border border-neutral-700 px-3 text-sm text-neutral-200"
      >
        Não
      </button>
    </span>
  );
}
