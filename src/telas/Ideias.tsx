import { useEffect, useState } from "react";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import type { Ideia, StatusIdeia } from "../lib/tipos";
import { NOMES_STATUS_IDEIA } from "../lib/tipos";
import { carrosselVazio, carrosseis, ideias, semear } from "../lib/dados";
import { btnP, btnS, campo, rotulo } from "../lib/ui";
import ConfirmarBotao from "../components/ConfirmarBotao";
import AvisoExemplos from "../components/AvisoExemplos";
import { db } from "../nucleo";

const FORMATOS = ["Carrossel", "Foto", "Vídeo curto", "Stories"];

export default function Ideias({ onAbrir }: { onAbrir: (id: string) => void }) {
  const [itens, setItens] = useState<Ideia[] | null>(null);
  const [erro, setErro] = useState("");
  const [assunto, setAssunto] = useState("");
  const [formato, setFormato] = useState("Carrossel");
  const [filtro, setFiltro] = useState<StatusIdeia | "todas">("todas");
  const [aviso, setAviso] = useState("");

  async function carregar() {
    try {
      setErro("");
      await semear();
      setItens(await ideias.listar());
    } catch {
      setErro("Não consegui carregar as ideias.");
    }
  }
  useEffect(() => {
    void carregar();
    return db.observar(() => { void carregar(); });
  }, []);

  async function adicionar(e: React.FormEvent) {
    e.preventDefault();
    if (assunto.trim().length < 3) return setAviso("Escreva a ideia com pelo menos 3 letras.");
    try {
      await ideias.criar({ assunto: assunto.trim(), formato, status: "ideia" });
      setAssunto("");
      setAviso("");
      carregar();
    } catch {
      setAviso("Não consegui guardar a ideia.");
    }
  }
  async function mudarStatus(i: Ideia, status: StatusIdeia) {
    try {
      await ideias.atualizar(i.id, { status });
      carregar();
    } catch {
      setAviso("Não consegui atualizar.");
    }
  }
  async function apagar(i: Ideia) {
    try {
      await ideias.remover(i.id);
      carregar();
    } catch {
      setAviso("Não consegui apagar.");
    }
  }
  async function virarCarrossel(i: Ideia) {
    try {
      const c = await carrosseis.criar(carrosselVazio(i.assunto));
      await ideias.atualizar(i.id, { status: "produzindo" });
      onAbrir(c.id);
    } catch {
      setAviso("Não consegui criar o carrossel.");
    }
  }

  const vistas = (itens ?? []).filter((i) => filtro === "todas" || i.status === filtro);

  const acoes = (i: Ideia) => (
    <>
      <select className={`${campo} w-auto`} value={i.status} onChange={(e) => mudarStatus(i, e.target.value as StatusIdeia)} aria-label="Situação">
        {(Object.keys(NOMES_STATUS_IDEIA) as StatusIdeia[]).map((s) => (
          <option key={s} value={s}>{NOMES_STATUS_IDEIA[s]}</option>
        ))}
      </select>
      <button type="button" onClick={() => virarCarrossel(i)} className={btnS}>
        <Sparkles size={16} /> Virar carrossel
      </button>
      <ConfirmarBotao onConfirmar={() => apagar(i)} titulo="Apagar ideia">
        <Trash2 size={16} />
      </ConfirmarBotao>
    </>
  );

  return (
    <div className="space-y-4 p-4 lg:p-8">
      <h1 className="text-xl font-semibold">Banco de ideias</h1>
      <form onSubmit={adicionar} className="space-y-3 rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 lg:max-w-2xl">
        <div>
          <label className={rotulo}>Nova ideia de conteúdo</label>
          <input className={campo} value={assunto} onChange={(e) => setAssunto(e.target.value)} placeholder="Ex.: Erros comuns de quem está começando" />
        </div>
        <div className="flex gap-2">
          <select className={campo} value={formato} onChange={(e) => setFormato(e.target.value)} aria-label="Formato">
            {FORMATOS.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
          <button type="submit" className={btnP}>
            <Plus size={18} /> Guardar
          </button>
        </div>
      </form>

      {aviso && <p className="text-sm text-amber-300">{aviso}</p>}
      {erro && (
        <p className="text-sm text-red-300">
          {erro} <button type="button" onClick={carregar} className="underline">Tentar de novo</button>
        </p>
      )}
      {itens?.some((i) => i.exemplo) && <AvisoExemplos onApagado={carregar} />}

      <div className="flex flex-wrap gap-2">
        {(["todas", "ideia", "produzindo", "publicada"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFiltro(f)}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-sm ${filtro === f ? "border-lime-300 text-lime-300" : "border-neutral-700 text-neutral-300"}`}
          >
            {f === "todas" ? "Todas" : NOMES_STATUS_IDEIA[f]}
          </button>
        ))}
      </div>

      {itens === null && !erro && <p className="py-8 text-center text-neutral-400">Carregando...</p>}
      {itens && itens.length === 0 && (
        <p className="rounded-xl border border-dashed border-neutral-700 p-6 text-center text-sm text-neutral-400">
          Anote aqui tudo o que passar pela cabeça. Depois é só transformar em carrossel.
        </p>
      )}

      <ul className="space-y-3 lg:hidden">
        {vistas.map((i) => (
          <li key={i.id} className="space-y-2 rounded-xl border border-neutral-800 bg-neutral-900/60 p-3">
            <p className="font-medium">{i.assunto}</p>
            <p className="text-xs text-neutral-400">{i.formato}{i.exemplo ? " · exemplo" : ""}</p>
            <div className="flex flex-wrap items-center gap-2">{acoes(i)}</div>
          </li>
        ))}
      </ul>

      {vistas.length > 0 && (
        <div className="hidden overflow-hidden rounded-xl border border-neutral-800 lg:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-900 text-xs text-neutral-400">
              <tr>
                <th className="p-3 font-medium">Ideia</th>
                <th className="p-3 font-medium">Formato</th>
                <th className="p-3 text-right font-medium">Situação e ações</th>
              </tr>
            </thead>
            <tbody>
              {vistas.map((i) => (
                <tr key={i.id} className="border-t border-neutral-800 hover:bg-neutral-900/60">
                  <td className="p-3 font-medium">{i.assunto}</td>
                  <td className="p-3 text-neutral-300">{i.formato}{i.exemplo ? " · exemplo" : ""}</td>
                  <td className="p-3">
                    <div className="flex items-center justify-end gap-2">{acoes(i)}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
