import { db } from "./nucleo_ponte";
import type { Base, Carrossel, Config, Ideia } from "./tipos";
import { CARROSSEIS_EXEMPLO, IDEIAS_EXEMPLO } from "./exemplos";

export const carrosseis = db.colecao<Carrossel>("carrosseis");
export const ideias = db.colecao<Ideia>("ideias");
const config = db.colecao<Config>("config");

export function carrosselVazio(titulo: string): Omit<Carrossel, keyof Base> {
  return {
    titulo,
    perfil: "@seunegocio",
    tema: "noite",
    status: "rascunho",
    slides: [
      { tipo: "capa", titulo, texto: "Arraste para o lado" },
      { tipo: "conteudo", titulo: "Primeiro ponto", texto: "Escreva aqui a explicação." },
      { tipo: "final", titulo: "Gostou?", texto: "Salve e compartilhe com quem precisa." },
    ],
  };
}

let semeando: Promise<void> | null = null;

export function semear(): Promise<void> {
  if (!semeando) {
    semeando = (async () => {
      const cfg = await config.listar();
      if (cfg.some((c) => c.chave === "semeado")) return;
      const [c, i] = await Promise.all([carrosseis.listar(), ideias.listar()]);
      if (c.length === 0) for (const x of CARROSSEIS_EXEMPLO) await carrosseis.criar(x);
      if (i.length === 0) for (const x of IDEIAS_EXEMPLO) await ideias.criar(x);
      await config.criar({ chave: "semeado" });
    })().catch((e) => {
      semeando = null;
      throw e;
    });
  }
  return semeando;
}

export async function apagarExemplos(): Promise<void> {
  const [c, i] = await Promise.all([carrosseis.listar(), ideias.listar()]);
  for (const x of c) if (x.exemplo) await carrosseis.remover(x.id);
  for (const x of i) if (x.exemplo) await ideias.remover(x.id);
}
