"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import type { Photo } from "@/types/proprietaire";

/** Same limits as the API (upload.helpers.ts): JPEG, PNG or WebP, 10 MB max. */
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 10 * 1024 * 1024;
const MESSAGES = { 503: "Le stockage des images n'est pas configuré sur le serveur." };

interface PhotoManagerProps {
  /** `/shops/:id/photos` or `/services/:id/photos`. */
  base: string;
  /** Shops have a main photo, the one shown first to clients. */
  hasPrimary?: boolean;
}

/** Photos of a shop or a service: add, order, choose the main one, remove. */
export function PhotoManager({ base, hasPrimary }: PhotoManagerProps) {
  const { data: photos, error: loadError, reload } = useApi<Photo[]>(base);
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function add(file: File | undefined) {
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) return setError("Choisissez une image JPEG, PNG ou WebP.");
    if (file.size > MAX_BYTES) return setError("L'image doit faire 10 Mo maximum.");
    setError("");
    setBusy(true);
    try {
      const { uploadUrl, objectKey } = await api<{ uploadUrl: string; objectKey: string }>(`${base}/upload-url`, {
        method: "POST",
        body: { contentType: file.type, sizeBytes: file.size },
      });
      const upload = await fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      if (!upload.ok) throw new TypeError(`Storage answered ${upload.status}`);
      await api(base, { method: "POST", body: { objectKey } });
      reload();
    } catch (err) {
      setError(err instanceof TypeError ? "L'envoi de l'image a échoué : vérifiez la configuration du stockage (CORS) ou réessayez." : errorMessage(err, MESSAGES));
    }
    setBusy(false);
  }

  async function act(action: () => Promise<unknown>) {
    setError("");
    try {
      await action();
      reload();
    } catch (err) {
      setError(errorMessage(err, MESSAGES));
    }
  }

  function move(index: number, by: number) {
    if (!photos) return;
    const ids = photos.map((photo) => photo.id);
    [ids[index], ids[index + by]] = [ids[index + by], ids[index]];
    return act(() => api(`${base}/order`, { method: "PUT", body: { photoIds: ids } }));
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos?.map((photo, index) => (
          <div key={photo.id} className="flex flex-col gap-1 rounded-lg border p-2">
            {/* Signed storage URLs, which expire: not for the image optimizer. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.url} alt={`Photo ${index + 1}`} className="aspect-video w-full rounded-md object-cover" />
            <div className="flex items-center justify-between">
              <div className="flex">
                <Button type="button" variant="ghost" size="icon-xs" aria-label={`Avancer la photo ${index + 1}`} disabled={index === 0} onClick={() => move(index, -1)}>
                  <ChevronLeft />
                </Button>
                <Button type="button" variant="ghost" size="icon-xs" aria-label={`Reculer la photo ${index + 1}`} disabled={index === photos.length - 1} onClick={() => move(index, 1)}>
                  <ChevronRight />
                </Button>
              </div>
              <div className="flex">
                {hasPrimary && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={photo.isPrimary ? `Photo ${index + 1} : photo principale` : `Choisir la photo ${index + 1} comme principale`}
                    aria-pressed={!!photo.isPrimary}
                    onClick={() => act(() => api(`${base}/${photo.id}`, { method: "PATCH", body: { isPrimary: true } }))}
                  >
                    <Star className={photo.isPrimary ? "fill-current text-warning" : undefined} />
                  </Button>
                )}
                <Button type="button" variant="ghost" size="icon-xs" className="text-destructive" aria-label={`Supprimer la photo ${index + 1}`} onClick={() => act(() => api(`${base}/${photo.id}`, { method: "DELETE" }))}>
                  <Trash2 />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {photos?.length === 0 && <p className="text-sm text-muted-foreground">Aucune photo pour le moment.</p>}
      <div>
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? "Envoi…" : "Ajouter une photo"}
        </Button>
      </div>
      <input
        ref={input}
        type="file"
        accept={ACCEPTED.join(",")}
        className="hidden"
        aria-label="Choisir une photo"
        onChange={(e) => {
          add(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <p className="text-xs text-muted-foreground">JPEG, PNG ou WebP, 10 Mo maximum.</p>
      {(loadError || error) && <FieldError>{loadError || error}</FieldError>}
    </div>
  );
}
