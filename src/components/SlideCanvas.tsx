import { useEffect, useRef } from "react";
import type { Slide } from "../lib/tipos";
import type { Tema } from "../lib/temas";
import { desenharSlide } from "../lib/exportar";

type Props = { slides: Slide[]; indice: number; tema: Tema; perfil: string; className?: string };

export default function SlideCanvas({ slides, indice, tema, perfil, className = "" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current) desenharSlide(ref.current, slides, indice, tema, perfil);
  }, [slides, indice, tema, perfil]);
  return <canvas ref={ref} width={1080} height={1080} className={`block h-auto w-full ${className}`} />;
}
