export type Base = { id: string; criado_em: string; atualizado_em: string };

export type TipoSlide = "capa" | "conteudo" | "final";
export type Slide = { tipo: TipoSlide; titulo: string; texto: string };

export type Status = "rascunho" | "pronto" | "publicado";

export type Carrossel = Base & {
  titulo: string;
  perfil: string;
  tema: string;
  status: Status;
  slides: Slide[];
  exemplo?: boolean;
};

export type StatusIdeia = "ideia" | "produzindo" | "publicada";

export type Ideia = Base & {
  assunto: string;
  formato: string;
  status: StatusIdeia;
  exemplo?: boolean;
};

export type Config = Base & { chave: string };

export const NOMES_STATUS: Record<Status, string> = {
  rascunho: "Rascunho",
  pronto: "Pronto para postar",
  publicado: "Publicado",
};

export const NOMES_STATUS_IDEIA: Record<StatusIdeia, string> = {
  ideia: "Ideia",
  produzindo: "Produzindo",
  publicada: "Publicada",
};
