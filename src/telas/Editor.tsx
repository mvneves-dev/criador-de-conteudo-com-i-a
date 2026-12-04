import { useEffect, useState } from "react";
import { ArrowLeft, Download, Image as Img, Plus, Save } from "lucide-react";
import type { Carrossel, Slide, Status } from "../lib/tipos";
import { NOMES_STATUS } from "../lib/tipos";
import { TEMAS, temaPorId } from "../lib/temas";
import { carrosseis } from "../lib/dados";
import { baixar, baixarZip, pngBlob, slug } from "../lib/exportar";
import { btnP, btnS, campo, cartao, rotulo } from "../lib/ui";
import SlideCanvas from "../components/SlideCanvas";
import EditorSlide from "../components/EditorSlide";

export default function Editor({ id, voltar }: { id: string; voltar: () => void }) {
  const [c, setC] = useState<Carrossel | null>(null);
  const [sel, setSel] = useState(0);
  const [sujo, setSujo] = useState(false);
  const [msg, setMsg] = useState("");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    carrosseis
      .listar()
      .then((l) => {
        const a = l.find((x) => x.id === id);
        if (a) setC(a);
        else setErro("Este carrossel não foi encontrado.");
      })
      .catch(() => setErro("Não consegui abrir o carrossel."));
  }, [id]);

  if (erro) return <Aviso texto={erro} voltar={voltar} />;
  if (!c) return <p className="p-6 text-center text-neutral-400">Carregando...</p>;

  const tema = temaPorId(c.tema);
  const slide = c.slides[Math.min(sel, c.slides.length - 1)];
  const i = c.slides.indexOf(slide);

  function mudar(p: Partial<Carrossel>) {
    setC((a) => (a ? { ...a, ...p } : a));
    setSujo(true);
    setMsg("");
  }
  function mudarSlides(l: Slide[], novoSel = i) {
    mudar({ slides: l });
    setSel(novoSel);
  }
  function mudarSlide(p: Partial<Slide>) {
    mudarSlides(c!.slides.map((s, k) => (k === i ? { ...s, ...p } : s)));
  }
  function mover(d: -1 | 1) {
    const l = [...c!.slides];
    [l[i], l[i + d]] = [l[i + d], l[i]];
    mudarSlides(l, i + d);
  }
  function adicionar() {
    const l = [...c!.slides];
    l.splice(i + 1, 0, { tipo: "conteudo", titulo: "Novo ponto", texto: "Escreva aqui." });
    mudarSlides(l, i + 1);
  }
  function remover() {
    mudarSlides(c!.slides.filter((_, k) => k !== i), Math.max(0, i - 1));
  }

  async function salvar() {
    if (!c!.titulo.trim()) return setMsg("Dê um nome ao carrossel antes de salvar.");
    setOcupado(true);
    try {
      await carrosseis.atualizar(c!.id, {
        titulo: c!.titulo, perfil: c!.perfil, tema: c!.tema, status: c!.status, slides: c!.slides, exemplo: false,
      });
      setSujo(false);
      setMsg("Salvo!");
    } catch {
      setMsg("Não consegui salvar. Tente de novo.");
    }
    setOcupado(false);
  }
  async function exportar(todos: boolean) {
    setOcupado(true);
    setMsg("Gerando imagens...");
    try {
      if (todos) await baixarZip(c!.titulo, c!.slides, tema, c!.perfil);
      else baixar(await pngBlob(c!.slides, i, tema, c!.perfil), `${slug(c!.titulo)}_${i + 1}.png`);
      setMsg("Download iniciado.");
    } catch {
      setMsg("Não consegui gerar as imagens neste navegador.");
    }
    setOcupado(false);
  }

  return (
    <div className="space-y-4 p-4 lg:p-8">
      <div className="flex items-center gap-2">
        <button type="button" aria-label="Voltar" onClick={voltar} className={btnS}>
          <ArrowLeft size={18} />
        </button>
        <input className={campo} value={c.titulo} onChange={(e) => mudar({ titulo: e.target.value })} aria-label="Nome do carrossel" />
        <button type="button" onClick={salvar} disabled={!sujo || ocupado} className={btnP}>
          <Save size={16} /> Salvar
        </button>
      </div>
      {(msg || sujo) && <p className="text-sm text-lime-300">{msg || "Você tem alterações não salvas."}</p>}

      <div className="space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0">
        <div className="space-y-4">
          <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-neutral-800 lg:max-w-xl">
            <SlideCanvas slides={c.slides} indice={i} tema={tema} perfil={c.perfil} />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {c.slides.map((_, k) => (
              <button
                key={k}
                type="button"
                aria-label={`Slide ${k + 1}`}
                onClick={() => setSel(k)}
                className={`w-20 shrink-0 overflow-hidden rounded-lg border-2 ${k === i ? "border-lime-300" : "border-neutral-800"}`}
              >
                <SlideCanvas slides={c.slides} indice={k} tema={tema} perfil={c.perfil} />
              </button>
            ))}
            <button type="button" onClick={adicionar} aria-label="Adicionar slide" className={`${btnS} h-20 w-20 shrink-0`}>
              <Plus size={20} />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <section className={cartao}>
            <h2 className="mb-3 text-sm font-semibold text-neutral-200">Slide {i + 1} de {c.slides.length}</h2>
            <EditorSlide slide={slide} indice={i} total={c.slides.length} onMudar={mudarSlide} onMover={mover} onRemover={remover} />
          </section>

          <section className={`${cartao} space-y-3`}>
            <h2 className="text-sm font-semibold text-neutral-200">Visual e perfil</h2>
            <div>
              <label className={rotulo}>Seu @ (aparece nos slides)</label>
              <input className={campo} value={c.perfil} onChange={(e) => mudar({ perfil: e.target.value })} />
            </div>
            <div>
              <label className={rotulo}>Cores</label>
              <div className="flex flex-wrap gap-2">
                {TEMAS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => mudar({ tema: t.id })}
                    className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm ${c.tema === t.id ? "border-lime-300 text-lime-300" : "border-neutral-700 text-neutral-300"}`}
                  >
                    <span className="h-5 w-5 rounded-full border border-neutral-600" style={{ background: `linear-gradient(135deg, ${t.fundo} 50%, ${t.destaque} 50%)` }} />
                    {t.nome}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={rotulo}>Situação</label>
              <select className={campo} value={c.status} onChange={(e) => mudar({ status: e.target.value as Status })}>
                {(Object.keys(NOMES_STATUS) as Status[]).map((s) => (
                  <option key={s} value={s}>{NOMES_STATUS[s]}</option>
                ))}
              </select>
            </div>
          </section>

          <section className={`${cartao} space-y-3`}>
            <h2 className="text-sm font-semibold text-neutral-200">Baixar</h2>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnP} disabled={ocupado} onClick={() => exportar(true)}>
                <Download size={16} /> Baixar tudo (ZIP)
              </button>
              <button type="button" className={btnS} disabled={ocupado} onClick={() => exportar(false)}>
                <Img size={16} /> Só este slide (PNG)
              </button>
            </div>
            <p className="text-xs text-neutral-400">
              As imagens saem em 1080x1080, o tamanho do feed. A postagem no Instagram é feita por você: baixe e envie pelo aplicativo.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

function Aviso({ texto, voltar }: { texto: string; voltar: () => void }) {
  return (
    <div className="space-y-3 p-6 text-center">
      <p className="text-red-300">{texto}</p>
      <button type="button" onClick={voltar} className={btnS}>Voltar</button>
    </div>
  );
}
