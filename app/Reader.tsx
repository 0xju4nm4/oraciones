"use client";

import { useEffect, useMemo, useRef, useState, useCallback, Fragment } from "react";
import type { Mensaje, TemBlock } from "@/data/types";
import { anchorId, groupLabel, norm } from "./lib";

export default function Reader() {
  const [MENSAJES, setMensajes] = useState<Mensaje[]>([]);
  const [TEMARIO, setTemario] = useState<TemBlock[]>([]);
  const [cargando, setCargando] = useState(true);

  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string>("");
  const [menuOpen, setMenuOpen] = useState(false); // drawer del índice en mobile

  const principalRef = useRef<HTMLDivElement>(null);
  const clickScrolling = useRef(false);

  // Índice para localizar un mensaje por su número.
  const byNum = useMemo(() => new Map(MENSAJES.map((m) => [m.n, m])), [MENSAJES]);

  // Carga de datos (estáticos desde /public/data).
  useEffect(() => {
    let vivo = true;
    Promise.all([
      fetch("/data/mensajes.json").then((r) => r.json()),
      fetch("/data/temario.json").then((r) => r.json()),
    ]).then(([ms, tb]) => {
      if (!vivo) return;
      setMensajes(ms as Mensaje[]);
      setTemario(tb as TemBlock[]);
      setCargando(false);
    });
    return () => {
      vivo = false;
    };
  }, []);

  // Cerrar el drawer con Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Mensajes mostrados a la derecha (todos, o filtrados por búsqueda).
  const visibles = useMemo(() => {
    const q = norm(query.trim());
    if (!q) return MENSAJES;
    return MENSAJES.filter((m) => {
      if (m.n.toLowerCase() === query.trim().toLowerCase()) return true;
      return norm(
        m.n + " " + m.f + " " + (m.nota ?? "") + " " + m.t.join(" ") + " " + (m.e?.join(" ") ?? "")
      ).includes(q);
    });
  }, [query, MENSAJES]);

  const grupos = useMemo(() => {
    const map = new Map<string, Mensaje[]>();
    for (const m of visibles) {
      const g = groupLabel(m);
      const arr = map.get(g) ?? [];
      arr.push(m);
      map.set(g, arr);
    }
    return Array.from(map.entries());
  }, [visibles]);

  // Ir a un mensaje por su número (vinculación índice → mensaje).
  const irANumero = useCallback(
    (numero: string) => {
      const m = byNum.get(numero);
      if (!m) return; // el número no corresponde a un mensaje existente
      setMenuOpen(false); // cerrar el drawer en mobile al elegir
      if (query) setQuery(""); // limpiar filtro para poder localizarlo
      const id = anchorId(m);
      const scroll = () => {
        const el = principalRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
        if (!el) return;
        clickScrolling.current = true;
        setActiveId(id);
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        window.setTimeout(() => (clickScrolling.current = false), 650);
      };
      // Si había filtro, esperar al re-render antes de desplazar.
      if (query) window.setTimeout(scroll, 30);
      else scroll();
    },
    [byNum, query]
  );

  return (
    <>
      <header className="header">
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-controls="guia"
          aria-label={menuOpen ? "Cerrar índice" : "Abrir índice"}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
        <div className="header-title">
          <span className="header-mark">✦</span>
          <div>
            <h1>Mensajes de María del Rosario de San Nicolás, y de Jesús</h1>
            <p className="header-sub">
              Recibidos durante las Apariciones en San Nicolás de los Arroyos, Argentina
            </p>
          </div>
        </div>
        <div className="search">
          <input
            type="search"
            placeholder="Buscar por palabra o número…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("");
            }}
            aria-label="Buscar mensajes"
          />
        </div>
      </header>

      <div className="layout">
        {/* Backdrop del drawer (solo mobile) */}
        <div
          className={`backdrop${menuOpen ? " show" : ""}`}
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />

        {/* --- Guía: Índice Temático (calco del original) --- */}
        <aside id="guia" className={`sidebar${menuOpen ? " open" : ""}`}>
          <div className="drawer-head">
            <span>Índice Temático</span>
            <button onClick={() => setMenuOpen(false)} aria-label="Cerrar índice">
              ✕
            </button>
          </div>
          {cargando ? (
            <p className="vacio">Cargando el índice…</p>
          ) : (
            <div className="temario">
              {TEMARIO.map((b, i) => {
                if (b.k === "h") return <h2 className="tem-h" key={i}>{b.x}</h2>;
                if (b.k === "sub") return <div className="tem-sub" key={i}>{b.x}</div>;
                if (b.k === "note") return <p className="tem-note" key={i}>{b.x}</p>;
                if (b.k === "sec")
                  return (
                    <div className="tem-sec" key={i} id={`letra-${b.x}`}>
                      {b.x}
                    </div>
                  );
                // entrada
                const dash = b.t.startsWith("—") || b.t.startsWith("-");
                return (
                  <div className={`tem-e${dash ? " dash" : ""}`} key={i}>
                    {b.t && <span className="tem-t">{b.t}</span>}
                    {b.nums && <span className="tem-n"><Numeros nums={b.nums} onPick={irANumero} exists={byNum} /></span>}
                  </div>
                );
              })}
            </div>
          )}
        </aside>

        {/* --- Mensajes --- */}
        <main className="principal" ref={principalRef}>
          <div className="principal-inner">
            {cargando && <p className="intro">Cargando los mensajes…</p>}
            {!cargando && !query && (
              <div className="intro intro-portada">
                <p className="intro-l1">Elegí un tema en el Índice y tocá un número para ir al mensaje.</p>
                <p className="intro-l2">
                  Archivo Histórico de los mensajes difundidos entre 9/1983 y 2/1990.
                </p>
                <p className="intro-l2">
                  Proyecto laico privado, independiente y gratuito. No pertenece ni representa al
                  Obispado de San Nicolás ni al Santuario.
                </p>
              </div>
            )}
            {!cargando && query && (
              <p className="intro">
                {visibles.length} resultado{visibles.length !== 1 ? "s" : ""} para «{query}».{" "}
                <button className="link" onClick={() => setQuery("")}>
                  Ver todos
                </button>
              </p>
            )}

            {grupos.map(([g, items]) => (
              <section key={g}>
                <h2 className="seccion-titulo">{g}</h2>
                {items.map((m) => {
                  const id = anchorId(m);
                  return (
                    <article
                      key={id}
                      id={id}
                      className={`mensaje ${activeId === id ? "active" : ""}`}
                    >
                      <div className="mensaje-meta">
                        <span className="mensaje-numero">
                          {m.n.startsWith("PM") ? m.n : `N° ${m.n}`}
                        </span>
                        <span className="mensaje-fecha">{m.f}</span>
                        {m.nota && <span className="mensaje-nota">({m.nota})</span>}
                      </div>
                      {m.t.map((p, i) => (
                        <p className="mensaje-texto" key={i}>
                          {p}
                        </p>
                      ))}
                      {m.e && (
                        <div className="escritura">
                          {m.e.map((p, i) => (
                            <p key={i}>{p}</p>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </section>
            ))}
          </div>
          <button
            className="top"
            onClick={() => principalRef.current?.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Volver arriba"
            title="Volver arriba"
          >
            ↑
          </button>
        </main>
      </div>
    </>
  );
}

// Renderiza una lista de números "466, 517, ..." preservando el texto,
// con cada número clickeable si existe el mensaje.
function Numeros({
  nums,
  onPick,
  exists,
}: {
  nums: string;
  onPick: (n: string) => void;
  exists: Map<string, Mensaje>;
}) {
  // Divide en tokens de número (incl. "PM 12") y el resto (comas, puntos, texto).
  const partes = nums.split(/(PM\s*\d+|\d+)/g);
  return (
    <>
      {partes.map((p, i) => {
        if (/^(PM\s*\d+|\d+)$/.test(p)) {
          const key = p.replace(/\s+/g, " ").trim();
          const hay = exists.has(key);
          return hay ? (
            <button key={i} className="num" onClick={() => onPick(key)} title={`Ir al mensaje ${key}`}>
              {p}
            </button>
          ) : (
            <span key={i} className="num-off">
              {p}
            </span>
          );
        }
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}
