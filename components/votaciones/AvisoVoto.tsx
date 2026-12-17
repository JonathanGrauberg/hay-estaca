"use client";

import type { CSSProperties } from "react";
import { Check, PartyPopper, Trophy } from "lucide-react";

export interface Aviso {
  categoria: string;
  votadas: number;
  total: number;
  // Cambió un voto que ya tenía (no suma).
  cambio: boolean;
}

// Tonos de rojo (y algo de blanco) para el festejo.
const COLORES = ["#ff2d2d", "#e01b1b", "#ff6b6b", "#b30000", "#ffffff", "#ffb3b3"];
const PAPELITOS = 60;
const BANDERINES = 12;

// Pseudo-azar fijo por índice (sin Math.random en el render).
function azar(i: number, semilla: number) {
  const x = Math.sin(i * 12.9898 + semilla * 78.233) * 43758.5453;
  // Redondeado: el mismo número en el servidor y en el celu.
  return Math.round((x - Math.floor(x)) * 1000) / 1000;
}

function Festejo() {
  return (
    <>
      <svg
        viewBox="0 0 400 70"
        preserveAspectRatio="none"
        className="guirnalda pointer-events-none absolute inset-x-0 top-0 h-14 w-full"
        aria-hidden
      >
        <path d="M0 8 Q200 60 400 8" fill="none" stroke="#ff2d2d" strokeWidth="2" />
        {Array.from({ length: BANDERINES }, (_, i) => {
          const t = (i + 0.5) / BANDERINES;
          const x = t * 400;
          const y = 8 + 2 * t * (1 - t) * 52;
          return (
            <path
              key={i}
              d={`M${x - 12} ${y} L${x + 12} ${y} L${x} ${y + 26} Z`}
              fill={COLORES[i % 4]}
            />
          );
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {Array.from({ length: PAPELITOS }, (_, i) => (
          <span
            key={i}
            className="papelito"
            style={
              {
                left: `${azar(i, 1) * 100}%`,
                width: `${6 + azar(i, 2) * 6}px`,
                height: `${10 + azar(i, 3) * 8}px`,
                background: COLORES[Math.floor(azar(i, 4) * COLORES.length)],
                borderRadius: azar(i, 5) > 0.7 ? "50%" : "2px",
                animationDuration: `${2.5 + azar(i, 6) * 3}s`,
                animationDelay: `${-azar(i, 7) * 5}s`,
                "--deriva": `${(azar(i, 8) - 0.5) * 120}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </>
  );
}

// Cartel después de votar: cuántas faltan, o el festejo al completar todas.
export function AvisoVoto({
  aviso,
  nombre,
  siguiente,
  cerrar,
}: {
  aviso: Aviso;
  nombre: string;
  // Abre la próxima categoría sin votar (si queda alguna).
  siguiente: (() => void) | null;
  cerrar: () => void;
}) {
  const faltan = aviso.total - aviso.votadas;
  const completo = faltan === 0 && !aviso.cambio;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={completo ? "Completaste todos los votos" : "Voto guardado"}
      onClick={cerrar}
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-black/70 px-6"
    >
      {completo && <Festejo />}
      <div
        onClick={(evento) => evento.stopPropagation()}
        className="sobre-abierto relative z-10 flex w-full max-w-sm flex-col items-center gap-3 rounded-2xl border-2 border-primary bg-card px-6 py-7 text-center"
      >
        {completo ? (
          <>
            <Trophy className="cumple-torta h-14 w-14 text-primary" strokeWidth={1.5} />
            <p className="font-heading text-5xl leading-none tracking-wide text-primary">
              ¡GRACIAS, {nombre.toUpperCase()}!
            </p>
            <p className="text-base text-foreground">
              Completaste los <b>{aviso.total} votos</b> 🎉
            </p>
            <p className="text-xs text-muted-foreground-2">
              Los resultados se revelan en la despedida. Hasta entonces podés cambiar tus votos.
            </p>
          </>
        ) : (
          <>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
              {aviso.cambio ? <Check className="h-7 w-7" /> : <PartyPopper className="h-7 w-7" />}
            </div>
            <p className="text-sm text-muted-foreground">
              {aviso.cambio ? "Cambiaste tu voto en" : "Votaste"}
            </p>
            <p className="font-heading text-3xl leading-tight tracking-wide text-foreground">
              {aviso.categoria.toUpperCase()}
            </p>
            <p className="text-base text-foreground">
              {faltan === 0
                ? "Ya votaste todas las categorías."
                : faltan === 1
                  ? <>Te falta votar <b>1</b> categoría</>
                  : <>Te faltan votar <b>{faltan}</b> categorías</>}
            </p>
            {/* Barrita de progreso. */}
            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-500"
                style={{ width: `${(aviso.votadas / aviso.total) * 100}%` }}
              />
            </div>
            <p className="-mt-1 text-xs text-muted-foreground-2">
              {aviso.votadas} de {aviso.total}
            </p>
          </>
        )}
        <div className="mt-2 flex w-full flex-col gap-2">
          {siguiente && !completo && (
            <button
              type="button"
              onClick={siguiente}
              className="rounded-full bg-primary px-4 py-3 text-base font-bold text-primary-foreground active:scale-95"
            >
              Votar la siguiente
            </button>
          )}
          <button
            type="button"
            onClick={cerrar}
            className={
              completo
                ? "rounded-full bg-primary px-4 py-3 text-base font-bold text-primary-foreground active:scale-95"
                : "rounded-full border border-border px-4 py-2.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
            }
          >
            {completo ? "¡Genial!" : "Cerrar"}
          </button>
        </div>
      </div>
    </div>
  );
}
