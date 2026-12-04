import { useState } from "react";
import { Layers, Lightbulb, Plug, Wand2 } from "lucide-react";
import Lista from "./telas/Lista";
import ComClaude from "./telas/ComClaude";
import Ideias from "./telas/Ideias";
import Editor from "./telas/Editor";
import IntegracoesApi from "./telas/IntegracoesApi";

type Aba = "carrosseis" | "claude" | "ideias" | "api";

const ABAS: { id: Aba; nome: string; nomeMobile?: string; Icone: typeof Layers }[] = [
  { id: "carrosseis", nome: "Carrosséis", Icone: Layers },
  { id: "claude", nome: "Criar conteúdo", Icone: Wand2 },
  { id: "ideias", nome: "Ideias", Icone: Lightbulb },
  { id: "api", nome: "Integrações / API", nomeMobile: "API", Icone: Plug },
];

export default function App() {
  const [aba, setAba] = useState<Aba>("carrosseis");
  const [editando, setEditando] = useState<string | null>(null);

  return (
    <div className="flex min-h-screen flex-col bg-neutral-950 text-neutral-100">
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-60 flex-col border-r border-neutral-800 bg-neutral-950 lg:flex">
        <div className="px-5 py-6 text-base font-semibold text-lime-300">Estúdio de Conteúdo</div>
        <nav className="flex flex-col gap-1 px-3">
          {ABAS.map(({ id, nome, Icone }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setEditando(null);
                setAba(id);
              }}
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm ${aba === id && !editando ? "bg-neutral-800 text-lime-300" : "text-neutral-400 hover:bg-neutral-900"}`}
            >
              <Icone size={20} />
              {nome}
            </button>
          ))}
        </nav>
      </aside>

      {!editando && (
        <nav className="fixed inset-x-0 bottom-0 pb-[env(safe-area-inset-bottom)] md:pb-0 z-10 border-t border-neutral-800 bg-neutral-950/95 backdrop-blur md:static md:order-first md:border-b md:border-t-0 lg:hidden">
          <div className="mx-auto flex max-w-3xl items-center">
            <span className="hidden px-4 text-sm font-semibold text-lime-300 md:block">Estúdio de Conteúdo</span>
            {ABAS.map(({ id, nome, nomeMobile, Icone }) => (
              <button
                key={id}
                type="button"
                onClick={() => setAba(id)}
                className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs md:flex-row md:gap-2 md:text-sm ${aba === id ? "text-lime-300" : "text-neutral-400"}`}
              >
                <Icone size={20} />
                {nomeMobile || nome}
              </button>
            ))}
          </div>
        </nav>
      )}
      <main className="mx-auto w-full max-w-3xl flex-1 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-8 lg:ml-60 lg:mr-0 lg:w-auto lg:min-w-0 lg:max-w-none lg:pb-8">
        <div className="lg:mx-auto lg:max-w-6xl">
          {editando ? (
            <Editor id={editando} voltar={() => setEditando(null)} />
          ) : aba === "carrosseis" ? (
            <Lista onAbrir={setEditando} />
          ) : aba === "claude" ? (
            <ComClaude onCriado={setEditando} onConfigurarApi={() => setAba("api")} />
          ) : aba === "api" ? (
            <IntegracoesApi />
          ) : (
            <Ideias onAbrir={setEditando} />
          )}
        </div>
      </main>
    </div>
  );
}
