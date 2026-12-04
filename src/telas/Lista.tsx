import { useEffect, useMemo, useState } from "react";
import { Copy, Plus, Search, Trash2 } from "lucide-react";
import type { Carrossel, Status } from "../lib/tipos";
import { NOMES_STATUS } from "../lib/tipos";
import { temaPorId } from "../lib/temas";
import { carrosselVazio, carrosseis, semear } from "../lib/dados";
import { btnP, btnS, campo } from "../lib/ui";
import SlideCanvas from "../components/SlideCanvas";
import ConfirmarBotao from "../components/ConfirmarBotao";
import AvisoExemplos from "../components/AvisoExemplos";
import { db } from "../nucleo";

const COR: Record<Status, string> = {
  rascunho: "bg-neutral-700 text-neutral-200",
  pronto: "bg-lime-300/20 text-lime-300",
  publicado: "bg-sky-400/20 text-sky-300",
};

export default function Lista({ onAbrir }: { onAbrir: (id: string) => void }) {
  const [itens, setItens] = useState<Carrossel[] | null>(null);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Status | "todos">("todos");
  const [perfil, setPerfil] = useState("todos");
  const [ocupado, setOcupado] = useState(false);

  async function carregar() {
    try {
      setErro("");
      await semear();
      setItens(await carrosseis.listar());
    } catch {
      setErro("Não consegui carregar seus carrosséis.");
    }
  }
  useEffect(() => {
    void carregar();
    return db.observar(() => { void carregar(); });
  }, []);

  const vistos = useMemo(
    () =>
      (itens ?? []).filter(
        (c) =>
          (filtro === "todos" || c.status === filtro) &&
          (perfil === "todos" || c.perfil === perfil) &&
          c.titulo.toLowerCase().includes(busca.trim().toLowerCase())
      ),
    [itens, busca, filtro, perfil]
  );

  async function novo() {
    setOcupado(true);
    try {
      const c = await carrosseis.criar(carrosselVazio("Novo carrossel"));
      onAbrir(c.id);
    } catch {
      setErro("Não consegui criar o carrossel.");
    }
    setOcupado(false);
  }
  async function duplicar(c: Carrossel) {
    try {
      await carrosseis.criar({ titulo: c.titulo + " (cópia)", perfil: c.perfil, tema: c.tema, status: "rascunho", slides: c.slides });
      carregar();
    } catch {
      setErro("Não consegui duplicar.");
    }
  }
  async function apagar(c: Carrossel) {
    try {
      await carrosseis.remover(c.id);
      carregar();
    } catch {
      setErro("Não consegui apagar.");
    }
  }

  return (
    <div className="space-y-4 p-4 lg:p-8">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Meus carrosséis</h1>
        <button type="button" onClick={novo} disabled={ocupado} className={btnP}>
          <Plus size={18} /> Novo
        </button>
      </div>

      {erro && (
        <p className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
          {erro}{" "}
          <button type="button" onClick={carregar} className="underline">Tentar de novo</button>
        </p>
      )}
      {itens?.some((c) => c.exemplo) && <AvisoExemplos onApagado={carregar} />}

      <section aria-label="Fluxo editorial" className="border-y border-neutral-800 py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-medium">Sua mesa de produção</h2>
          <p className="text-sm text-neutral-400">Revise o texto, exporte os slides e publique no seu canal.</p>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {(["rascunho", "pronto", "publicado"] as const).map((etapa) => (
            <button key={etapa} type="button" aria-pressed={filtro === etapa} onClick={() => setFiltro(filtro === etapa ? "todos" : etapa)} className={`min-h-20 rounded-lg p-3 text-left ${filtro === etapa ? "bg-neutral-800 text-lime-300" : "hover:bg-neutral-900"}`}>
              <span className="block text-2xl font-semibold">{itens?.filter((c) => c.status === etapa && (perfil === "todos" || c.perfil === perfil)).length ?? "–"}</span>
              <span className="text-xs">{NOMES_STATUS[etapa]}</span>
            </button>
          ))}
        </div>
      </section>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative lg:w-96">
          <Search size={18} className="absolute left-3 top-3.5 text-neutral-500" />
          <input className={`${campo} pl-10`} aria-label="Buscar carrossel pelo nome" placeholder="Buscar pelo nome" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </div>
        <select aria-label="Filtrar por perfil" className={`${campo} lg:max-w-52`} value={perfil} onChange={(e) => setPerfil(e.target.value)}>
          <option value="todos">Todos os perfis</option>
          {[...new Set((itens ?? []).map((c) => c.perfil))].map((p) => <option key={p} value={p}>{p || "Sem perfil"}</option>)}
        </select>
        <div className="flex min-w-0 gap-2 overflow-x-auto">
          {(["todos", "rascunho", "pronto", "publicado"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFiltro(f)}
              className={`min-h-11 shrink-0 rounded-full border px-4 text-sm ${filtro === f ? "border-lime-300 text-lime-300" : "border-neutral-700 text-neutral-300"}`}
            >
              {f === "todos" ? "Todos" : NOMES_STATUS[f]}
            </button>
          ))}
        </div>
      </div>

      <section className="border-b border-neutral-800 pb-4">
        <h2 className="py-3 font-medium text-lime-300">Fluxo de produção</h2>
        <p className="text-sm text-neutral-400">Organize ideias, revise o texto e edite cada slide antes de marcar o carrossel como pronto. A publicação é manual: exporte os arquivos e envie pelo canal escolhido. A geração assistida usa o provedor configurado na aba Integrações / API; a revisão continua com você.</p>
      </section>
      {itens === null && !erro && <p className="py-10 text-center text-neutral-400">Carregando...</p>}
      {itens && itens.length === 0 && (
        <div className="rounded-xl border border-dashed border-neutral-700 p-8 text-center">
          <p className="font-medium">Nenhum carrossel ainda</p>
          <p className="mt-1 text-sm text-neutral-400">Toque em Novo ou use Criar conteúdo para preparar um rascunho.</p>
        </div>
      )}
      {itens && itens.length > 0 && vistos.length === 0 && (
        <p className="py-6 text-center text-sm text-neutral-400">Nada encontrado com essa busca.</p>
      )}

      <ul className="space-y-3 lg:hidden">
        {vistos.map((c) => (
          <li key={c.id} className="flex gap-3 rounded-xl border border-neutral-800 bg-neutral-900/60 p-3">
            <button type="button" onClick={() => onAbrir(c.id)} className="w-24 shrink-0 self-start overflow-hidden rounded-lg" aria-label={`Abrir ${c.titulo}`}>
              <SlideCanvas slides={c.slides} indice={0} tema={temaPorId(c.tema)} perfil={c.perfil} />
            </button>
            <div className="min-w-0 flex-1 space-y-2">
              <button type="button" onClick={() => onAbrir(c.id)} className="block min-h-11 w-full text-left">
                <p className="truncate font-medium">{c.titulo}</p>
                <p className="text-xs text-neutral-400">{c.slides.length} slides{c.exemplo ? " · exemplo" : ""}</p>
              </button>
              <span className={`inline-block rounded-full px-2 py-0.5 text-xs ${COR[c.status]}`}>{NOMES_STATUS[c.status]}</span>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => duplicar(c)} className={btnS} aria-label="Duplicar" title="Duplicar">
                  <Copy size={16} />
                </button>
                <ConfirmarBotao onConfirmar={() => apagar(c)} titulo="Apagar carrossel">
                  <Trash2 size={16} />
                </ConfirmarBotao>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {vistos.length > 0 && (
        <div className="hidden overflow-hidden rounded-xl border border-neutral-800 lg:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-900 text-xs text-neutral-400">
              <tr>
                <th className="p-3 font-medium">Capa</th>
                <th className="p-3 font-medium">Nome</th>
                <th className="p-3 font-medium">Slides</th>
                <th className="p-3 font-medium">Situação</th>
                <th className="p-3 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {vistos.map((c) => (
                <tr key={c.id} className="border-t border-neutral-800 hover:bg-neutral-900/60">
                  <td className="w-24 p-3">
                    <button type="button" onClick={() => onAbrir(c.id)} className="block w-20 overflow-hidden rounded-lg" aria-label={`Abrir ${c.titulo}`}>
                      <SlideCanvas slides={c.slides} indice={0} tema={temaPorId(c.tema)} perfil={c.perfil} />
                    </button>
                  </td>
                  <td className="p-3">
                    <button type="button" onClick={() => onAbrir(c.id)} className="text-left font-medium hover:text-lime-300">
                      {c.titulo}
                    </button>
                    {c.exemplo && <span className="ml-2 text-xs text-neutral-400">exemplo</span>}
                  </td>
                  <td className="p-3 text-neutral-300">{c.slides.length}</td>
                  <td className="p-3">
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs ${COR[c.status]}`}>{NOMES_STATUS[c.status]}</span>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => duplicar(c)} className={btnS} aria-label="Duplicar" title="Duplicar">
                        <Copy size={16} />
                      </button>
                      <ConfirmarBotao onConfirmar={() => apagar(c)} titulo="Apagar carrossel">
                        <Trash2 size={16} />
                      </ConfirmarBotao>
                    </div>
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
