"use client";

import { useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { adminApi, api, errorMessage } from "@/lib/api";

/** Same limits as the API (avatar.service.ts): JPEG, PNG or WebP, 5 MB max. */
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

interface AvatarUploadProps {
  /** Whose picture: the routes differ between owners (`/me`) and admins (`/admin/me`). */
  space: "owner" | "admin";
  initials: string;
  url?: string | null;
  onChange: (url: string | null) => void;
}

/**
 * Profile picture. The file doesn't go through the API: it asks for a signed URL, sends the file
 * directly to the storage, then registers it on the account.
 */
export function AvatarUpload({ space, initials, url, onChange }: AvatarUploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const client = space === "admin" ? adminApi : api;
  const base = space === "admin" ? "/admin/me/avatar" : "/me/avatar";
  const messages = { 503: "Le stockage des images n'est pas configuré sur le serveur." };

  async function choose(file: File | undefined) {
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) return setError("Choisissez une image JPEG, PNG ou WebP.");
    if (file.size > MAX_BYTES) return setError("L'image doit faire 5 Mo maximum.");
    setError("");
    setBusy(true);
    try {
      const { uploadUrl, objectKey } = await client<{ uploadUrl: string; objectKey: string }>(`${base}/upload-url`, {
        method: "POST",
        body: { contentType: file.type, sizeBytes: file.size },
      });
      const upload = await fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      if (!upload.ok) throw new TypeError(`Storage answered ${upload.status}`);
      const { avatarUrl } = await client<{ avatarUrl: string | null }>(base, { method: "PUT", body: { objectKey } });
      onChange(avatarUrl);
    } catch (err) {
      setError(err instanceof TypeError ? "L'envoi de l'image a échoué : vérifiez la configuration du stockage (CORS) ou réessayez." : errorMessage(err, messages));
    }
    setBusy(false);
  }

  async function remove() {
    setError("");
    setBusy(true);
    try {
      await client(base, { method: "DELETE" });
      onChange(null);
    } catch (err) {
      setError(errorMessage(err, messages));
    }
    setBusy(false);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-4">
        <Avatar className="size-16">
          {url && <AvatarImage src={url} alt="Photo de profil" />}
          <AvatarFallback className="text-lg font-bold">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? "Envoi…" : url ? "Changer la photo" : "Ajouter une photo"}
          </Button>
          {url && (
            <Button type="button" variant="ghost" size="sm" className="text-destructive" disabled={busy} onClick={remove}>
              Supprimer
            </Button>
          )}
        </div>
        <input
          ref={input}
          type="file"
          accept={ACCEPTED.join(",")}
          className="hidden"
          aria-label="Choisir une photo de profil"
          onChange={(e) => {
            choose(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      <p className="text-xs text-muted-foreground">JPEG, PNG ou WebP, 5 Mo maximum.</p>
      {error && <FieldError>{error}</FieldError>}
    </div>
  );
}
