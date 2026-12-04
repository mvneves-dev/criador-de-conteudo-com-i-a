import { useState } from "react";
import { ClipboardCopy, Wand2 } from "lucide-react";
import { carrosseis } from "../lib/dados";
import { lerResposta, montarPrompt } from "../lib/prompt";
import { btnP, btnS, campo, cartao, rotulo } from "../lib/ui";
import { ia } from "../nucleo";

export default function ComClaude({ onCriado, onConfigurarApi }: { onCriado: (id: string) => void; onConfigurarApi: () => void }) {
  const [assunto, setAssunto] = useState("");
  const [publico, setPublico] = useState("");
  const [objetivo, setObjetivo] = useState("");
  const [tom, setTom] = useState("");
  const [qtd, setQtd] = useState(6);
  const [perfil, setPerfil] = useState("@seunegocio");
  const [resposta, setResposta] = useState("");
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const pronto = assunto.trim().length > 2;
  const prompt = pronto ? montarPrompt({ assunto: assunto.trim(), publico, objetivo, tom, qtd }) : "";

  async function copiar() {
    try {
      await navigator.clipboard.writeText(prompt);
      setAviso("Pedido copiado. Agora cole no Claude.");
    } catch {
      setAviso("Não deu para copiar sozinho. Toque na caixa, selecione tudo e copie.");
    }
  }

  async function montar() {
    const slides = lerResposta(resposta);
    if (slides.length < 2) {
      setAviso("Não encontrei os slides. A resposta precisa ter linhas como: Slide 1: Título | Texto.");
      return;
    }
    setOcupado(true);
    try {
      const c = await carrosseis.criar({
        titulo: assunto.trim() || slides[0].titulo,
        perfil: perfil.trim(),
        tema: "noite",
        status: "rascunho",
        slides,
      });
      onCriado(c.id);
    } catch {
      setAviso("Não consegui criar o carrossel. Tente de novo.");
    }
    setOcupado(false);
  }

  async function gerar() {
    if (!pronto || ocupado) return;
    setOcupado(true); setAviso("");
    try {
      const texto = await ia.perguntar(prompt);
      if (lerResposta(texto).length < 2) throw new Error("A resposta não trouxe pelo menos dois slides no formato esperado.");
      setResposta(texto); setAviso("Texto pronto para revisar. Quando estiver bom, toque em Montar carrossel.");
    } catch (falha) {
      setAviso(falha instanceof Error ? falha.message : "Não foi possível gerar o texto. Seu briefing continua preenchido.");
    } finally { setOcupado(false); }
  }

  return (
    <div className="space-y-4 p-4 lg:p-8">
      <h1 className="text-xl font-semibold">Criar conteúdo</h1>
      <p className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">
        Gere texto com o provedor compatível configurado na aba API e revise antes de montar. Você também pode trazer texto de outra ferramenta ou escrever os slides.
      </p>

      <div className="space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0">
        <section className={`${cartao} space-y-3`}>
          <h2 className="text-sm font-semibold">1. Conte o que você quer</h2>
          <div>
            <label className={rotulo}>Assunto do carrossel *</label>
            <input className={campo} value={assunto} onChange={(e) => setAssunto(e.target.value)} placeholder="Ex.: 5 cuidados com a pele no verão" />
          </div>
          <div>
            <label className={rotulo}>Para quem é</label>
            <input className={campo} value={publico} onChange={(e) => setPublico(e.target.value)} placeholder="Ex.: mulheres de 25 a 45 anos" />
          </div>
          <div>
            <label className={rotulo}>O que você quer que a pessoa faça</label>
            <input className={campo} value={objetivo} onChange={(e) => setObjetivo(e.target.value)} placeholder="Ex.: chamar no WhatsApp" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={rotulo}>Tom de voz</label>
              <input className={campo} value={tom} onChange={(e) => setTom(e.target.value)} placeholder="Ex.: leve e animado" />
            </div>
            <div>
              <label className={rotulo}>Número de slides</label>
              <select className={campo} value={qtd} onChange={(e) => setQtd(Number(e.target.value))}>
                {[4, 5, 6, 7, 8, 10].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
          </div>
          {pronto ? (
            <>
              <button type="button" onClick={gerar} disabled={ocupado} className={btnP}>{ocupado ? "Gerando..." : "Gerar com minha API"}</button>
              <button type="button" onClick={onConfigurarApi} className={btnS}>Configurar API</button>
              <details><summary className="min-h-11 cursor-pointer py-3 text-sm">Usar o Claude ou outra ferramenta</summary><textarea readOnly rows={8} value={prompt} onFocus={(e) => e.currentTarget.select()} className={`${campo} text-sm`} />
              <button type="button" onClick={copiar} className={btnP}>
                <ClipboardCopy size={16} /> Copiar pedido para o Claude
              </button></details>
            </>
          ) : (
            <p className="text-sm text-neutral-400">Escreva o assunto para o pedido aparecer aqui.</p>
          )}
        </section>

        <section className={`${cartao} space-y-3`}>
          <h2 className="text-sm font-semibold">2. Revise os slides</h2>
          <textarea
            rows={7}
            className={campo}
            value={resposta}
            onChange={(e) => setResposta(e.target.value)}
            placeholder={"Slide 1: Título | Texto de apoio\nSlide 2: Título | Texto de apoio"}
          />
          <div>
            <label className={rotulo}>Seu @ nos slides</label>
            <input className={campo} value={perfil} onChange={(e) => setPerfil(e.target.value)} />
          </div>
          <button type="button" onClick={montar} disabled={ocupado || !resposta.trim()} className={btnP}>
            <Wand2 size={16} /> {ocupado ? "Montando..." : "Montar carrossel"}
          </button>
          <p className="text-xs text-neutral-400">Depois de montar, você ajusta cada slide e escolhe as cores.</p>
        </section>
      </div>

      {aviso && <p className="rounded-lg bg-neutral-800 p-3 text-sm text-neutral-200">{aviso}</p>}
      <button type="button" className={`${btnS} hidden`} aria-hidden tabIndex={-1} />
    </div>
  );
}
