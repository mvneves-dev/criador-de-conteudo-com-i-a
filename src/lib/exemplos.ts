import type { Base, Carrossel, Ideia } from "./tipos";

export const CARROSSEIS_EXEMPLO: Omit<Carrossel, keyof Base>[] = [
  {
    titulo: "5 erros que travam suas vendas",
    perfil: "@seunegocio",
    tema: "noite",
    status: "pronto",
    exemplo: true,
    slides: [
      { tipo: "capa", titulo: "5 erros que travam suas vendas no Instagram", texto: "Arraste e veja se você comete algum" },
      { tipo: "conteudo", titulo: "Postar sem objetivo", texto: "Antes de criar, decida: esse post é para atrair, ensinar ou vender?" },
      { tipo: "conteudo", titulo: "Bio confusa", texto: "Em uma frase diga o que você vende, para quem e como chamar você." },
      { tipo: "conteudo", titulo: "Sumir por semanas", texto: "Constância vence perfeição. Duas postagens por semana já mudam o jogo." },
      { tipo: "conteudo", titulo: "Não chamar para ação", texto: "Termine todo post pedindo algo: comente, salve ou mande mensagem." },
      { tipo: "final", titulo: "Quer vender mais?", texto: "Salve este post e mande uma mensagem com a palavra QUERO." },
    ],
  },
  {
    titulo: "Planejar a semana de posts",
    perfil: "@seunegocio",
    tema: "creme",
    status: "rascunho",
    exemplo: true,
    slides: [
      { tipo: "capa", titulo: "Planeje a semana de posts em 15 minutos", texto: "Passo a passo simples" },
      { tipo: "conteudo", titulo: "Escolha 3 temas", texto: "Um que ensine, um que mostre bastidores e um que venda." },
      { tipo: "conteudo", titulo: "Defina o formato", texto: "Carrossel para ensinar, vídeo curto para mostrar, foto para vender." },
      { tipo: "conteudo", titulo: "Reserve um horário", texto: "Bloqueie 30 minutos na agenda para criar tudo de uma vez." },
      { tipo: "final", titulo: "Pronto!", texto: "Comece hoje e me conte nos comentários como foi." },
    ],
  },
];

export const IDEIAS_EXEMPLO: Omit<Ideia, keyof Base>[] = [
  { assunto: "Bastidores de como preparamos um pedido", formato: "Carrossel", status: "ideia", exemplo: true },
  { assunto: "3 perguntas que clientes sempre fazem", formato: "Carrossel", status: "produzindo", exemplo: true },
  { assunto: "Antes e depois de um cliente atendido", formato: "Foto", status: "ideia", exemplo: true },
  { assunto: "Promoção do mês e como aproveitar", formato: "Carrossel", status: "publicada", exemplo: true },
];
