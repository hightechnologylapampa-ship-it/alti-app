"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Camera, ImagePlus, Loader2, X } from "lucide-react";
import { publicarPostal, type ActionState } from "@/lib/actions";
import { FOTO_LADO, FOTO_MAX_BYTES, ORIGEN_MAX, SALUDO_MAX } from "@/lib/rincon";
import { FormMessage, inputCls } from "@/components/form-bits";

/** Achica la foto en el celular (lado mayor 1280 px, JPEG) para que suba rápido con poca señal. */
async function achicarFoto(file: File): Promise<Blob> {
  let src: ImageBitmap | HTMLImageElement | null = null;
  try {
    src = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    src = await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }
  if (!src) {
    if (["image/jpeg", "image/png", "image/webp"].includes(file.type) && file.size <= FOTO_MAX_BYTES) return file;
    throw new Error("No pudimos leer esa foto. Probá con otra (JPG o PNG).");
  }
  const w = src.width, h = src.height;
  const k = Math.min(1, FOTO_LADO / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * k);
  canvas.height = Math.round(h * k);
  canvas.getContext("2d")!.drawImage(src, 0, 0, canvas.width, canvas.height);
  if ("close" in src) src.close();
  const toBlob = (q: number) => new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", q));
  let blob = await toBlob(0.82);
  if (blob && blob.size > 900_000) blob = await toBlob(0.68);
  if (!blob) throw new Error("No pudimos preparar la foto. Probá con otra.");
  return blob;
}

export function PostalForm({ loggedIn }: { loggedIn: boolean }) {
  const [state, dispatch, pending] = useActionState<ActionState, FormData>(publicarPostal, null);
  const [foto, setFoto] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [preparando, setPreparando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saludo, setSaludo] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  useEffect(() => {
    if (!state?.ok) return;
    form.current?.reset();
    const t = setTimeout(() => { setSaludo(""); setFoto(null); setPreview(null); }, 0);
    return () => clearTimeout(t);
  }, [state]);

  if (!loggedIn) {
    return (
      <div className="mb-3 rounded-2xl border border-mango/40 bg-gradient-to-br from-[#3a2616] to-zeus p-5 text-center">
        <p className="text-3xl">📸🧉</p>
        <p className="mt-2 font-bold">Dejá tu postal en la estación</p>
        <p className="mt-1 text-sm text-muted">Ingresá en un toque y sumá tu foto al libro de visitas de los ruteros.</p>
        <Link href="/ingresar?next=/rincon%23libro" className="mt-4 flex h-12 items-center justify-center rounded-xl bg-brand font-bold text-bg">
          Ingresar y dejar mi postal
        </Link>
      </div>
    );
  }

  async function elegir(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setPreparando(true);
    try {
      const blob = await achicarFoto(file);
      setFoto(blob);
      setPreview(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos leer esa foto");
    } finally {
      setPreparando(false);
    }
  }

  function quitar() {
    setFoto(null);
    setPreview(null);
    if (input.current) input.current.value = "";
  }

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!foto) return setError("Sacá o elegí una foto para tu postal");
    setError(null);
    const fd = new FormData(e.currentTarget);
    fd.set("foto", new File([foto], foto.type === "image/jpeg" ? "postal.jpg" : "postal", { type: foto.type }));
    startTransition(() => dispatch(fd));
  }

  return (
    <form ref={form} onSubmit={enviar} className="mb-3 rounded-2xl border border-mango/40 bg-gradient-to-br from-[#3a2616] to-zeus p-4">
      <p className="font-bold">Dejá tu postal</p>
      <div className="mt-3 flex gap-3">
        {/* Vista previa tipo polaroid */}
        <div className="w-[42%] shrink-0 -rotate-2 rounded-[3px] bg-[#fbf7ef] p-1.5 pb-4 shadow-lg">
          {preview ? (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Tu foto" className="aspect-square w-full rounded-[2px] object-cover" />
              <button type="button" onClick={quitar} aria-label="Quitar foto" className="absolute top-1 right-1 grid size-7 place-items-center rounded-full bg-black/70 text-white">
                <X className="size-4" />
              </button>
            </div>
          ) : (
            <label className="grid aspect-square w-full cursor-pointer place-items-center rounded-[2px] border-2 border-dashed border-zeus/30 bg-cloud/30 text-zeus">
              {preparando ? (
                <Loader2 className="size-7 animate-spin" />
              ) : (
                <span className="flex flex-col items-center gap-1 text-center text-[11px] font-bold">
                  <Camera className="size-7" /> Sacá o elegí
                  <br />una foto
                </span>
              )}
              <input ref={input} type="file" accept="image/*" onChange={elegir} className="sr-only" />
            </label>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <textarea
            name="saludo"
            required
            maxLength={SALUDO_MAX}
            rows={4}
            value={saludo}
            onChange={(e) => setSaludo(e.target.value)}
            placeholder="Tu saludo: “¡Parada obligada camino al sur!”"
            className={`${inputCls} h-auto px-3 py-2.5 text-sm`}
          />
          <p className={`-mt-1 text-right text-[11px] ${saludo.length > SALUDO_MAX - 15 ? "text-mango" : "text-muted"}`}>{saludo.length}/{SALUDO_MAX}</p>
          <input name="origen" maxLength={ORIGEN_MAX} placeholder="¿De dónde venís? (opcional)" autoComplete="off" className={`${inputCls} h-11 px-3 text-sm`} />
        </div>
      </div>
      {!preview && !preparando && (
        <button type="button" onClick={() => input.current?.click()} className="mt-3 flex items-center gap-1.5 text-xs font-bold text-mango">
          <ImagePlus className="size-4" /> Elegir foto de la galería o la cámara
        </button>
      )}
      <button
        type="submit"
        disabled={pending || preparando}
        className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand font-bold text-bg transition active:scale-[0.98] disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? "Subiendo tu postal…" : "Pegar mi postal en el libro"}
      </button>
      {error ? <p role="status" className="mt-3 text-sm text-danger">{error}</p> : <FormMessage state={state} />}
    </form>
  );
}
