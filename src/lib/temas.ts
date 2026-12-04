export type Tema = {
  id: string;
  nome: string;
  fundo: string;
  texto: string;
  suave: string;
  destaque: string;
};

export const TEMAS: Tema[] = [
  { id: "noite", nome: "Noite e lima", fundo: "#0a0a0a", texto: "#fafafa", suave: "#a3a3a3", destaque: "#bef264" },
  { id: "creme", nome: "Creme e terracota", fundo: "#f6efe4", texto: "#2b1d14", suave: "#7a6555", destaque: "#c2410c" },
  { id: "azul", nome: "Azul e dourado", fundo: "#0b1b3a", texto: "#f1f5f9", suave: "#94a3b8", destaque: "#fbbf24" },
  { id: "rosa", nome: "Rosa vibrante", fundo: "#fff1f2", texto: "#4c0519", suave: "#9f5b6b", destaque: "#e11d48" },
  { id: "verde", nome: "Verde floresta", fundo: "#0f2e22", texto: "#ecfdf5", suave: "#86b9a2", destaque: "#6ee7b7" },
];

export function temaPorId(id: string): Tema {
  return TEMAS.find((t) => t.id === id) ?? TEMAS[0];
}
