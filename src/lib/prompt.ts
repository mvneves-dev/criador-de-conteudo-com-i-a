import type { Slide } from "./tipos";

export type Briefing = {
  assunto: string;
  publico: string;
  objetivo: string;
  tom: string;
  qtd: number;
};

export function montarPrompt(b: Briefing): string {
  return [
    `Você é um redator de redes sociais. Crie o texto de um carrossel de Instagram com ${b.qtd} slides.`,
    ``,
    `Assunto: ${b.assunto}`,
    `Público: ${b.publico || "pessoas interessadas no assunto"}`,
    `Objetivo: ${b.objetivo || "engajar e levar a pessoa a entrar em contato"}`,
    `Tom de voz: ${b.tom || "próximo e direto"}`,
    ``,
    `Regras:`,
    `- Slide 1 é a capa: título curto que prenda a atenção.`,
    `- Slides do meio: um ponto por slide, título com até 8 palavras e texto com até 30 palavras.`,
    `- Último slide: chamada para ação clara.`,
    `- Português do Brasil, sem travessão, sem emojis.`,
    ``,
    `Responda SOMENTE neste formato, uma linha por slide:`,
    `Slide 1: Título | Texto de apoio`,
    `Slide 2: Título | Texto de apoio`,
  ].join("\n");
}

export function lerResposta(texto: string): Slide[] {
  const itens: { titulo: string; texto: string }[] = [];
  for (const linha of texto.split("\n")) {
    const m = linha.match(/^\s*[*#\s]*slide\s*\d+\s*[*]*\s*[:.\-–]\s*(.*)$/i);
    if (!m) continue;
    const limpo = m[1].replace(/\*+/g, "").trim();
    const corte = limpo.indexOf("|");
    const titulo = (corte >= 0 ? limpo.slice(0, corte) : limpo).trim();
    const corpo = corte >= 0 ? limpo.slice(corte + 1).trim() : "";
    if (titulo) itens.push({ titulo, texto: corpo });
  }
  return itens.map((it, i) => ({
    ...it,
    tipo: i === 0 ? "capa" : i === itens.length - 1 ? "final" : "conteudo",
  }));
}
