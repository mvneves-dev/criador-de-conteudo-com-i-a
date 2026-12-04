import { ArrowLeft, ArrowRight, Trash2 } from "lucide-react";
import type { Slide, TipoSlide } from "../lib/tipos";
import { campo, btnS, rotulo } from "../lib/ui";
import ConfirmarBotao from "./ConfirmarBotao";

type Props = {
  slide: Slide;
  indice: number;
  total: number;
  onMudar: (p: Partial<Slide>) => void;
  onMover: (d: -1 | 1) => void;
  onRemover: () => void;
};

export default function EditorSlide({ slide, indice, total, onMudar, onMover, onRemover }: Props) {
  return (
    <div className="space-y-3">
      <div>
        <label className={rotulo}>Tipo do slide</label>
        <select
          className={campo}
          value={slide.tipo}
          onChange={(e) => onMudar({ tipo: e.target.value as TipoSlide })}
        >
          <option value="capa">Capa</option>
          <option value="conteudo">Conteúdo (numerado)</option>
          <option value="final">Final (chamada para ação)</option>
        </select>
      </div>
      <div>
        <label className={rotulo}>Título</label>
        <input className={campo} value={slide.titulo} onChange={(e) => onMudar({ titulo: e.target.value })} />
      </div>
      <div>
        <label className={rotulo}>Texto de apoio</label>
        <textarea
          rows={4}
          className={campo}
          value={slide.texto}
          onChange={(e) => onMudar({ texto: e.target.value })}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={btnS} disabled={indice === 0} onClick={() => onMover(-1)}>
          <ArrowLeft size={16} /> Antes
        </button>
        <button type="button" className={btnS} disabled={indice === total - 1} onClick={() => onMover(1)}>
          Depois <ArrowRight size={16} />
        </button>
        <ConfirmarBotao titulo="Apagar slide" onConfirmar={onRemover} desabilitado={total <= 1}>
          <Trash2 size={18} />
        </ConfirmarBotao>
      </div>
    </div>
  );
}
