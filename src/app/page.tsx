"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { createWorker, Worker } from "tesseract.js";
import { jsPDF } from "jspdf";

interface ImageFile {
  id: string;
  file: File;
  preview: string;
  texto?: string;
}

type Estado = "idle" | "procesando" | "listo";

const GITHUB_URL = "https://github.com/NotExer";
const REPO_URL = "https://github.com/NotExer/text-extractor";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function ArrowUpIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
    </svg>
  );
}

function ArrowDownIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
  );
}

function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
  );
}

function UploadIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
    </svg>
  );
}

const FEATURES = [
  {
    title: "OCR en el navegador",
    description: "Todo el procesamiento ocurre localmente usando Tesseract.js. Tus imágenes nunca salen de tu dispositivo.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
      </svg>
    ),
  },
  {
    title: "Múltiples idiomas",
    description: "Soporte para español, inglés, francés, alemán, portugués e italiano con detección precisa de caracteres.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 21l5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 016-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 01-3.827-5.802" />
      </svg>
    ),
  },
  {
    title: "Sin límites",
    description: "Sube tantas imágenes como necesites. Reordénalas, elimínalas y genera un PDF unificado con todo el texto.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
      </svg>
    ),
  },
  {
    title: "Ctrl + V",
    description: "Pega imágenes directamente desde el portapapeles. Capturas de pantalla, recortes o cualquier imagen copiada.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
      </svg>
    ),
  },
];

export default function Home() {
  const [imagenes, setImagenes] = useState<ImageFile[]>([]);
  const [estado, setEstado] = useState<Estado>("idle");
  const [progreso, setProgreso] = useState({ actual: 0, total: 0 });
  const [idioma, setIdioma] = useState("spa");
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActivo, setDragActivo] = useState(false);
  const [pasteFlash, setPasteFlash] = useState(false);
  const [copiado, setCopiado] = useState<string | null>(null);

  const agregarArchivos = useCallback((files: FileList | File[]) => {
    const nuevas: ImageFile[] = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .map((file) => ({
        id: crypto.randomUUID(),
        file,
        preview: URL.createObjectURL(file),
      }));
    if (nuevas.length === 0) return;
    setImagenes((prev) => [...prev, ...nuevas]);
    setEstado("idle");
  }, []);

  useEffect(() => {
    const handler = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const archivos: File[] = [];
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) archivos.push(file);
        }
      }
      if (archivos.length > 0) {
        e.preventDefault();
        agregarArchivos(archivos);
        setPasteFlash(true);
        setTimeout(() => setPasteFlash(false), 600);
      }
    };
    document.addEventListener("paste", handler);
    return () => document.removeEventListener("paste", handler);
  }, [agregarArchivos]);

  const eliminar = (id: string) => {
    setImagenes((prev) => {
      const img = prev.find((i) => i.id === id);
      if (img) URL.revokeObjectURL(img.preview);
      return prev.filter((i) => i.id !== id);
    });
    setEstado("idle");
  };

  const mover = (index: number, dir: -1 | 1) => {
    setImagenes((prev) => {
      const arr = [...prev];
      const target = index + dir;
      if (target < 0 || target >= arr.length) return arr;
      [arr[index], arr[target]] = [arr[target], arr[index]];
      return arr;
    });
  };

  const procesar = async () => {
    if (imagenes.length === 0) return;
    setEstado("procesando");
    setProgreso({ actual: 0, total: imagenes.length });

    let worker: Worker | null = null;
    try {
      worker = await createWorker(idioma);
      const resultados: ImageFile[] = [];

      for (let i = 0; i < imagenes.length; i++) {
        setProgreso({ actual: i + 1, total: imagenes.length });
        const img = imagenes[i];
        const { data } = await worker.recognize(img.file);
        resultados.push({ ...img, texto: data.text.trim() });
      }

      await worker.terminate();
      setImagenes(resultados);
      setEstado("listo");
    } catch (err) {
      console.error(err);
      if (worker) await worker.terminate();
      setEstado("idle");
      alert("Error al procesar las imágenes. Revisa la consola.");
    }
  };

  const descargarPDF = () => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const anchoUtil = 170;
    const margenIzq = 20;

    imagenes.forEach((img, idx) => {
      if (idx > 0) doc.addPage();

      doc.setFontSize(14);
      doc.setTextColor(40, 40, 40);
      doc.text(img.file.name, margenIzq, 20);

      doc.setDrawColor(200);
      doc.line(margenIzq, 23, margenIzq + anchoUtil, 23);

      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      const texto = img.texto || "(No se detectó texto)";
      const lineas = doc.splitTextToSize(texto, anchoUtil);
      doc.text(lineas, margenIzq, 30);
    });

    doc.save("texto_extraido.pdf");
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActivo(false);
    if (e.dataTransfer.files.length) agregarArchivos(e.dataTransfer.files);
  };

  const porcentaje =
    progreso.total > 0
      ? Math.round((progreso.actual / progreso.total) * 100)
      : 0;

  return (
    <>
      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-zinc-800/60 bg-zinc-950/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2.5 group">
            <img src="/logo.png" alt="TextExtractor" className="w-8 h-8 rounded-lg" />
            <span className="font-semibold text-zinc-100 tracking-tight">
              TextExtractor
            </span>
          </a>

          <div className="flex items-center gap-4">
            <a
              href="#app"
              className="text-sm text-zinc-400 hover:text-zinc-200 transition-colors hidden sm:block"
            >
              Usar app
            </a>
            <a
              href="#demo"
              className="text-sm text-zinc-400 hover:text-zinc-200 transition-colors hidden sm:block"
            >
              Demo
            </a>
            <a
              href="#features"
              className="text-sm text-zinc-400 hover:text-zinc-200 transition-colors hidden sm:block"
            >
              Funciones
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              <GitHubIcon className="w-5 h-5" />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="pt-32 pb-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium mb-8 tracking-wide uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            Procesamiento local
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent leading-tight">
            Convierte imágenes en
            <br />
            texto extraíble
          </h1>
          <p className="text-zinc-500 mt-6 text-lg sm:text-xl max-w-xl mx-auto leading-relaxed">
            Sube capturas de pantalla, fotos de documentos o cualquier imagen con
            texto. Extrae el contenido con OCR y descárgalo como PDF.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <a
              href="#app"
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-8 py-3.5 rounded-2xl transition-all duration-200 hover:shadow-[0_0_30px_rgba(99,102,241,0.25)] active:scale-[0.98]"
            >
              Comenzar ahora
            </a>
          </div>
        </div>
      </section>


      {/* ── App Section ── */}
      <section id="app" className="pb-24 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
              Extrae texto ahora
            </h2>
            <p className="text-zinc-500 mt-3">
              Arrastra, selecciona o pega imágenes para comenzar
            </p>
          </div>

          {/* Zona de carga */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActivo(true);
            }}
            onDragLeave={() => setDragActivo(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className={`
              relative group border-2 border-dashed rounded-3xl p-14 text-center cursor-pointer
              transition-all duration-300 ease-out
              ${pasteFlash
                ? "border-emerald-500 bg-emerald-500/10 scale-[1.01]"
                : dragActivo
                  ? "border-indigo-500 bg-indigo-500/5 scale-[1.01] shadow-[0_0_40px_rgba(99,102,241,0.1)]"
                  : "border-zinc-800 hover:border-zinc-600 hover:bg-white/[0.01]"
              }
            `}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) agregarArchivos(e.target.files);
                e.target.value = "";
              }}
            />
            <UploadIcon className="w-12 h-12 text-zinc-600 mx-auto mb-5 transition-transform duration-300 group-hover:scale-110 group-hover:text-zinc-500" />
            <p className="text-zinc-300 text-lg font-medium">
              Arrastra imágenes aquí o haz clic para seleccionar
            </p>
            <p className="text-zinc-600 text-sm mt-2">
              PNG, JPG, BMP, TIFF, WebP — sin límite de archivos
            </p>
            <div className="flex items-center justify-center gap-3 mt-5">
              <kbd className="px-2.5 py-1 rounded-lg bg-zinc-800/80 border border-zinc-700 text-zinc-400 text-xs font-mono">
                Ctrl+V
              </kbd>
              <span className="text-zinc-600 text-xs">para pegar desde el portapapeles</span>
            </div>
          </div>

          {/* Lista de imágenes */}
          {imagenes.length > 0 && (
            <div className="mt-10 animate-fade-in">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-semibold text-zinc-200">
                  {imagenes.length} imagen{imagenes.length > 1 && "es"}
                </h3>
                <button
                  onClick={() => {
                    imagenes.forEach((i) => URL.revokeObjectURL(i.preview));
                    setImagenes([]);
                    setEstado("idle");
                  }}
                  className="text-sm text-zinc-500 hover:text-red-400 transition-colors duration-200"
                >
                  Limpiar todo
                </button>
              </div>

              <div className="space-y-2">
                {imagenes.map((img, idx) => (
                  <div
                    key={img.id}
                    className="
                      flex items-center gap-4 rounded-2xl p-3.5
                      bg-glass border border-glass-border
                      hover:bg-glass-hover
                      transition-all duration-200 animate-fade-in
                      backdrop-blur-sm
                    "
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <span className="text-zinc-600 font-mono text-xs w-6 text-right shrink-0">
                      {idx + 1}
                    </span>
                    <img
                      src={img.preview}
                      alt={img.file.name}
                      className="w-12 h-12 object-cover rounded-xl border border-zinc-800 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-zinc-300 truncate">{img.file.name}</p>
                      {img.texto !== undefined && (
                        <p className="text-xs text-emerald-500/80 mt-0.5 flex items-center gap-1">
                          <span className="w-1 h-1 rounded-full bg-emerald-500" />
                          {img.texto.length} caracteres
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        onClick={() => mover(idx, -1)}
                        disabled={idx === 0}
                        className="p-2 rounded-xl text-zinc-500 hover:text-zinc-300 hover:bg-white/5 disabled:opacity-20 disabled:hover:bg-transparent transition-all duration-200"
                        title="Subir"
                      >
                        <ArrowUpIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => mover(idx, 1)}
                        disabled={idx === imagenes.length - 1}
                        className="p-2 rounded-xl text-zinc-500 hover:text-zinc-300 hover:bg-white/5 disabled:opacity-20 disabled:hover:bg-transparent transition-all duration-200"
                        title="Bajar"
                      >
                        <ArrowDownIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => eliminar(img.id)}
                        className="p-2 rounded-xl text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 ml-0.5"
                        title="Eliminar"
                      >
                        <CloseIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Controles */}
          {imagenes.length > 0 && (
            <div className="mt-8 flex flex-col sm:flex-row items-center gap-4 animate-fade-in">
              <div className="flex items-center gap-3">
                <label htmlFor="idioma" className="text-sm text-zinc-500">
                  Idioma:
                </label>
                <select
                  id="idioma"
                  value={idioma}
                  onChange={(e) => setIdioma(e.target.value)}
                  disabled={estado === "procesando"}
                  className="
                    bg-zinc-900/60 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-300
                    focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20
                    disabled:opacity-50 transition-all duration-200
                    appearance-none cursor-pointer
                  "
                >
                  <option value="spa">Español</option>
                  <option value="eng">English</option>
                  <option value="fra">Français</option>
                  <option value="deu">Deutsch</option>
                  <option value="por">Português</option>
                  <option value="ita">Italiano</option>
                </select>
              </div>

              <div className="flex-1" />

              {estado !== "listo" && (
                <button
                  onClick={procesar}
                  disabled={estado === "procesando"}
                  className="
                    relative bg-indigo-600 hover:bg-indigo-500 text-white font-semibold
                    px-8 py-3 rounded-2xl transition-all duration-200
                    hover:shadow-[0_0_24px_rgba(99,102,241,0.3)]
                    active:scale-[0.98]
                    disabled:bg-indigo-900/50 disabled:text-indigo-400/50 disabled:cursor-not-allowed
                    disabled:shadow-none
                  "
                >
                  {estado === "procesando" ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Procesando...
                    </span>
                  ) : (
                    "Extraer texto"
                  )}
                </button>
              )}

              {estado === "listo" && (
                <button
                  onClick={descargarPDF}
                  className="
                    flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold
                    px-8 py-3 rounded-2xl transition-all duration-200
                    hover:shadow-[0_0_24px_rgba(52,211,153,0.25)]
                    active:scale-[0.98]
                  "
                >
                  <DownloadIcon className="w-4 h-4" />
                  Descargar PDF
                </button>
              )}
            </div>
          )}

          {/* Barra de progreso */}
          {estado === "procesando" && (
            <div className="mt-8 animate-fade-in">
              <div className="flex justify-between text-sm mb-3">
                <span className="text-zinc-400">
                  Procesando imagen {progreso.actual} de {progreso.total}
                </span>
                <span className="text-indigo-400 font-mono text-xs">{porcentaje}%</span>
              </div>
              <div className="w-full bg-zinc-900 rounded-full h-2 overflow-hidden border border-zinc-800">
                <div
                  className="bg-gradient-to-r from-indigo-600 to-indigo-400 h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${porcentaje}%` }}
                />
              </div>
            </div>
          )}

          {/* Vista previa del texto */}
          {estado === "listo" && (
            <div className="mt-12 space-y-4 animate-fade-in">
              <h3 className="text-lg font-semibold text-zinc-200 mb-6">
                Vista previa del texto
              </h3>
              {imagenes.map((img, idx) => (
                <div
                  key={img.id}
                  className="bg-glass border border-glass-border rounded-2xl p-6 backdrop-blur-sm"
                  style={{ animationDelay: `${idx * 80}ms` }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-zinc-600 bg-zinc-800/50 px-2 py-0.5 rounded-md">
                        {idx + 1}
                      </span>
                      <h4 className="text-sm font-medium text-zinc-400">
                        {img.file.name}
                      </h4>
                    </div>
                    {img.texto && (
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(img.texto!);
                          setCopiado(img.id);
                          setTimeout(() => setCopiado(null), 2000);
                        }}
                        className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700/50 px-3 py-1.5 rounded-lg transition-all duration-200"
                      >
                        {copiado === img.id ? (
                          <>
                            <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-emerald-400">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            <span className="text-emerald-400">Copiado</span>
                          </>
                        ) : (
                          <>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                            </svg>
                            Copiar
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  <pre className="text-sm text-zinc-300 whitespace-pre-wrap font-sans leading-relaxed">
                    {img.texto || "(No se detectó texto)"}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      
      {/* ── Video Demo ── */}
      <section id="demo" className="pb-24 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
              Mira cómo funciona
            </h2>
            <p className="text-zinc-500 mt-3">
              Un recorrido rápido por la aplicación en acción
            </p>
          </div>
          <div className="relative aspect-video w-full rounded-2xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
            <video
              className="w-full h-full object-cover pointer-events-none"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
            >
              <source src="/preview.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="pb-24 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
              Diseñado para ser simple y seguro
            </h2>
            <p className="text-zinc-500 mt-3 max-w-lg mx-auto">
              Sin cuentas, sin servidores, sin complicaciones. Todo corre en tu navegador.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-zinc-800/60 bg-zinc-900/30 p-6 hover:bg-zinc-900/50 transition-colors duration-200"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-base font-semibold text-zinc-200 mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-zinc-800/60 bg-zinc-950/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid sm:grid-cols-3 gap-10">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <img src="/logo.png" alt="TextExtractor" className="w-7 h-7 rounded-lg" />
                <span className="font-semibold text-zinc-200 tracking-tight text-sm">
                  TextExtractor
                </span>
              </div>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Herramienta de extracción de texto mediante OCR. Procesamiento
                100% local, sin envío de datos a servidores externos.
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-zinc-300 mb-4">Navegación</p>
              <ul className="space-y-2.5">
                <li>
                  <a href="#demo" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors">
                    Demo
                  </a>
                </li>
                <li>
                  <a href="#features" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors">
                    Funciones
                  </a>
                </li>
                <li>
                  <a href="#app" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors">
                    Usar aplicación
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-medium text-zinc-300 mb-4">Links</p>
              <ul className="space-y-2.5">
                <li>
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    <GitHubIcon className="w-4 h-4" />
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-zinc-800/60 mt-10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-zinc-700">
              Construido con Next.js, Tesseract.js y jsPDF
            </p>
            <p className="text-xs text-zinc-700">
              NotExer
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
