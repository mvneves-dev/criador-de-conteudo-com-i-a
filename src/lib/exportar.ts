import type { Slide } from "./tipos";
import type { Tema } from "./temas";

const T = 1080;
const M = 90;
const L = T - 2 * M;
const TITULO = 'Georgia, "Times New Roman", serif';
const CORPO = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

function quebrar(ctx: CanvasRenderingContext2D, texto: string): string[] {
  const linhas: string[] = [];
  for (const par of texto.split("\n")) {
    let atual = "";
    for (const p of par.split(" ")) {
      const teste = atual ? atual + " " + p : p;
      if (ctx.measureText(teste).width > L && atual) {
        linhas.push(atual);
        atual = p;
      } else atual = teste;
    }
    linhas.push(atual);
  }
  return linhas;
}

function ajustar(
  ctx: CanvasRenderingContext2D,
  texto: string,
  fonte: (t: number) => string,
  tam: number,
  min: number,
  maxAlt: number,
  lh: number
) {
  let t = tam;
  for (;;) {
    ctx.font = fonte(t);
    const linhas = quebrar(ctx, texto);
    if (linhas.length * t * lh <= maxAlt || t <= min) return { t, linhas };
    t -= 4;
  }
}

export function desenharSlide(canvas: HTMLCanvasElement, slides: Slide[], i: number, tema: Tema, perfil: string) {
  canvas.width = T;
  canvas.height = T;
  const ctx = canvas.getContext("2d");
  const s = slides[i];
  if (!ctx || !s) return;

  ctx.fillStyle = tema.fundo;
  ctx.fillRect(0, 0, T, T);
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = tema.destaque;
  ctx.beginPath();
  ctx.arc(T - 60, T - 60, 360, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.fillStyle = tema.suave;
  ctx.font = `600 30px ${CORPO}`;
  ctx.fillText(perfil, M, 80);
  ctx.textAlign = "right";
  ctx.fillText(`${i + 1}/${slides.length}`, T - M, 80);
  ctx.textAlign = "left";

  let y = 320;
  if (s.tipo === "conteudo") {
    const n = slides.slice(0, i + 1).filter((x) => x.tipo === "conteudo").length;
    ctx.fillStyle = tema.destaque;
    ctx.font = `700 150px ${TITULO}`;
    ctx.fillText(String(n).padStart(2, "0"), M, 170);
    y = 360;
  } else {
    ctx.fillStyle = tema.destaque;
    ctx.fillRect(M, 260, 120, 10);
  }

  const tamT = s.tipo === "conteudo" ? 68 : s.tipo === "capa" ? 96 : 80;
  const altT = s.tipo === "conteudo" ? 260 : 420;
  const tit = ajustar(ctx, s.titulo, (t) => `700 ${t}px ${TITULO}`, tamT, 36, altT, 1.15);
  ctx.font = `700 ${tit.t}px ${TITULO}`;
  ctx.fillStyle = tema.texto;
  tit.linhas.forEach((l, k) => ctx.fillText(l, M, y + k * tit.t * 1.15));
  y += tit.linhas.length * tit.t * 1.15 + 40;

  if (s.texto.trim()) {
    const c = ajustar(ctx, s.texto, (t) => `400 ${t}px ${CORPO}`, s.tipo === "conteudo" ? 42 : 38, 24, Math.max(900 - y, 60), 1.4);
    ctx.font = `400 ${c.t}px ${CORPO}`;
    ctx.fillStyle = s.tipo === "capa" ? tema.suave : tema.texto;
    c.linhas.forEach((l, k) => ctx.fillText(l, M, y + k * c.t * 1.4));
  }

  if (i < slides.length - 1) {
    ctx.textAlign = "right";
    ctx.fillStyle = tema.destaque;
    ctx.font = `600 32px ${CORPO}`;
    ctx.fillText("Arraste →", T - M, T - 110);
    ctx.textAlign = "left";
  } else if (perfil.trim()) {
    ctx.font = `700 34px ${CORPO}`;
    const w = ctx.measureText(perfil).width + 80;
    const x = M, yy = T - 200, h = 84, r = 42;
    ctx.fillStyle = tema.destaque;
    ctx.beginPath();
    ctx.moveTo(x + r, yy);
    ctx.arcTo(x + w, yy, x + w, yy + h, r);
    ctx.arcTo(x + w, yy + h, x, yy + h, r);
    ctx.arcTo(x, yy + h, x, yy, r);
    ctx.arcTo(x, yy, x + w, yy, r);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = tema.fundo;
    ctx.fillText(perfil, x + 40, yy + 24);
  }
}

export function pngBlob(slides: Slide[], i: number, tema: Tema, perfil: string): Promise<Blob> {
  const canvas = document.createElement("canvas");
  desenharSlide(canvas, slides, i, tema, perfil);
  return new Promise((ok, falha) =>
    canvas.toBlob((b) => (b ? ok(b) : falha(new Error("png"))), "image/png")
  );
}

const TAB = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t.push(c >>> 0);
  }
  return t;
})();

function crc32(d: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < d.length; i++) c = TAB[(c ^ d[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function criarZip(arqs: { nome: string; dados: Uint8Array }[]): Blob {
  const enc = new TextEncoder();
  const partes: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let pos = 0;
  for (const a of arqs) {
    const nome = enc.encode(a.nome);
    const crc = crc32(a.dados);
    const len = a.dados.length;
    const lh = new Uint8Array(30 + nome.length);
    const v = new DataView(lh.buffer);
    v.setUint32(0, 0x04034b50, true);
    v.setUint16(4, 20, true);
    v.setUint16(6, 0x0800, true);
    v.setUint16(12, 0x21, true);
    v.setUint32(14, crc, true);
    v.setUint32(18, len, true);
    v.setUint32(22, len, true);
    v.setUint16(26, nome.length, true);
    lh.set(nome, 30);
    const ch = new Uint8Array(46 + nome.length);
    const w = new DataView(ch.buffer);
    w.setUint32(0, 0x02014b50, true);
    w.setUint16(4, 20, true);
    w.setUint16(6, 20, true);
    w.setUint16(8, 0x0800, true);
    w.setUint16(14, 0x21, true);
    w.setUint32(16, crc, true);
    w.setUint32(20, len, true);
    w.setUint32(24, len, true);
    w.setUint16(28, nome.length, true);
    w.setUint32(42, pos, true);
    ch.set(nome, 46);
    partes.push(lh, a.dados);
    central.push(ch);
    pos += lh.length + len;
  }
  const tam = central.reduce((s, c) => s + c.length, 0);
  const fim = new Uint8Array(22);
  const f = new DataView(fim.buffer);
  f.setUint32(0, 0x06054b50, true);
  f.setUint16(8, arqs.length, true);
  f.setUint16(10, arqs.length, true);
  f.setUint32(12, tam, true);
  f.setUint32(16, pos, true);
  return new Blob([...partes, ...central, fim] as BlobPart[], { type: "application/zip" });
}

export function baixar(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function slug(t: string): string {
  const s = t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return s || "carrossel";
}

export async function baixarZip(titulo: string, slides: Slide[], tema: Tema, perfil: string) {
  const arqs: { nome: string; dados: Uint8Array }[] = [];
  for (let i = 0; i < slides.length; i++) {
    const b = await pngBlob(slides, i, tema, perfil);
    arqs.push({ nome: `slide_${String(i + 1).padStart(2, "0")}.png`, dados: new Uint8Array(await b.arrayBuffer()) });
  }
  baixar(criarZip(arqs), `${slug(titulo)}.zip`);
}
