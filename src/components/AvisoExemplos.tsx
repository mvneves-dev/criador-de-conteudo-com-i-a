import { useState } from "react";
import { apagarExemplos } from "../lib/dados";
import { btnS } from "../lib/ui";

export default function AvisoExemplos({ onApagado }: { onApagado: () => void }) {
  const [ocupado, setOcupado] = useState(false);
  async function apagar() {
    setOcupado(true);
    try {
      await apagarExemplos();
      onApagado();
    } finally {
      setOcupado(false);
    }
  }
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-lime-300/30 bg-lime-300/5 p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-neutral-300">Os itens marcados como exemplo estão aqui só para você ver o sistema funcionando.</p>
      <button type="button" onClick={apagar} disabled={ocupado} className={btnS}>
        {ocupado ? "Apagando..." : "Apagar exemplos"}
      </button>
    </div>
  );
}
