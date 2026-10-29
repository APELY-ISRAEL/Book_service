"use client";

import { useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";

/** Same limits as the API (avatar.service.ts): JPEG, PNG or WebP, 5 MB max. */
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

/** Profile picture: preview, change, remove. Used by both settings pages. */
export function AvatarUpload({ initials }: { initials: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");

  function choose(file: File | undefined) {
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) return setError("Choisissez une image JPEG, PNG ou WebP.");
    if (file.size > MAX_BYTES) return setError("L'image doit faire 5 Mo maximum.");
    setError("");
    // API: POST /me/avatar/upload-url (or /admin/me/avatar/upload-url), upload the file, then PUT /me/avatar.
    setPreview(URL.createObjectURL(file));
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-4">
        <Avatar className="size-16">
          {preview && <AvatarImage src={preview} alt="Photo de profil" />}
          <AvatarFallback className="text-lg font-bold">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => input.current?.click()}>
            {preview ? "Changer la photo" : "Ajouter une photo"}
          </Button>
          {preview && (
            // API: DELETE /me/avatar (or /admin/me/avatar).
            <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setPreview(null)}>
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
