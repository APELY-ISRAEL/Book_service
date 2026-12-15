"use client";

import { useState, type FormEvent } from "react";
import { NoShop, useOwner } from "@/components/proprietaire/owner-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage } from "@/lib/api";
import { formatStars, formatWhen } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import type { Paginated } from "@/types/admin";
import type { OwnerReview } from "@/types/proprietaire";
import { toast } from "sonner";

type Filter = "all" | "unanswered" | "reported";

const FILTERS: Record<Filter, (review: OwnerReview) => boolean> = {
  all: () => true,
  unanswered: (review) => !review.ownerReply && review.moderationStatus !== "removed",
  reported: (review) => review.moderationStatus !== null,
};
const MODERATION_LABELS = { reported: "Signalé, en attente", kept: "Conservé par l'équipe", removed: "Retiré par l'équipe" };
const LATEST = { limit: "100" };

export default function AvisPage() {
  const { shop } = useOwner();
  if (!shop) return <NoShop />;
  return <ShopReviews key={shop.id} shopId={shop.id} />;
}

function ShopReviews({ shopId }: { shopId: string }) {
  const { data, error: loadError, reload } = useApi<Paginated<OwnerReview>>(`/shops/${shopId}/avis`, LATEST);
  const { data: rating, reload: reloadRating } = useApi<{ averageRating: number | null; totalReviews: number }>(`/shops/${shopId}/rating`);
  const [filter, setFilter] = useState<Filter>("all");
  const [error, setError] = useState("");
  const [replying, setReplying] = useState<{ review: OwnerReview; text: string } | null>(null);
  const [reporting, setReporting] = useState<{ review: OwnerReview; text: string } | null>(null);
  const [dialogError, setDialogError] = useState("");

  async function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!replying) return;
    if (replying.text.trim().length < 2) return setDialogError("Écrivez votre réponse.");
    setDialogError("");
    try {
      await api(`/avis/${replying.review.id}/reply`, { method: "PUT", body: { reply: replying.text.trim() } });
      toast.success("Réponse publiée.");
      setReplying(null);
      reload();
    } catch (err) {
      setDialogError(errorMessage(err, { 409: "Cet avis a été retiré : vous ne pouvez plus y répondre." }));
    }
  }

  async function deleteReply(id: string) {
    setError("");
    try {
      await api(`/avis/${id}/reply`, { method: "DELETE" });
      toast.success("Réponse supprimée.");
      reload();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function sendReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reporting) return;
    if (reporting.text.trim().length < 3) return setDialogError("Indiquez le motif du signalement.");
    setDialogError("");
    try {
      await api(`/avis/${reporting.review.id}/report`, { method: "POST", body: { reason: reporting.text.trim() } });
      toast.success("Avis signalé à l'équipe Sérénité RDV.");
      setReporting(null);
      reload();
      reloadRating();
    } catch (err) {
      setDialogError(errorMessage(err, { 409: "Cet avis a déjà été signalé ou traité." }));
    }
  }

  const visible = data?.data.filter(FILTERS[filter]);

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Avis</h1>
        <p className="text-muted-foreground">Ce que vos clients disent de vous. Vos réponses sont publiques.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Note moyenne</CardDescription>
            <CardTitle className="text-2xl font-extrabold">{rating?.averageRating ? `${rating.averageRating.toFixed(1)} / 5` : "—"}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Avis publiés</CardDescription>
            <CardTitle className="text-2xl font-extrabold">{rating?.totalReviews ?? "—"}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Sans réponse</CardDescription>
            <CardTitle className="text-2xl font-extrabold">{data ? data.data.filter(FILTERS.unanswered).length : "—"}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Tabs value={filter} onValueChange={(value) => setFilter(value)}>
        <TabsList>
          <TabsTrigger value="all">Tous</TabsTrigger>
          <TabsTrigger value="unanswered">Sans réponse</TabsTrigger>
          <TabsTrigger value="reported">Signalés</TabsTrigger>
        </TabsList>
      </Tabs>
      {(loadError || error) && <FieldError>{loadError || error}</FieldError>}

      {visible?.length === 0 && <p className="rounded-xl border bg-card p-6 text-center text-muted-foreground">Aucun avis ici.</p>}
      <div className="flex flex-col gap-3">
        {visible?.map((review) => (
          <Card key={review.id}>
            <CardContent className="flex flex-col gap-2 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span aria-label={`${review.rating} sur 5`} className="font-bold text-warning">
                  {formatStars(review.rating)}
                </span>
                <span className="font-bold">{review.customerName}</span>
                <span className="text-muted-foreground">
                  {review.serviceName} · {formatWhen(review.createdAt)}
                </span>
                {review.moderationStatus && <Badge variant={review.moderationStatus === "removed" ? "destructive" : "outline"}>{MODERATION_LABELS[review.moderationStatus]}</Badge>}
              </div>
              <p>{review.comment ?? "Pas de commentaire."}</p>
              {review.ownerReply && (
                <div className="rounded-lg bg-muted p-3">
                  <p className="font-bold">Votre réponse</p>
                  <p>{review.ownerReply}</p>
                </div>
              )}
              {review.moderationStatus !== "removed" && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={review.ownerReply ? "outline" : "default"}
                    onClick={() => {
                      setDialogError("");
                      setReplying({ review, text: review.ownerReply ?? "" });
                    }}
                  >
                    {review.ownerReply ? "Modifier ma réponse" : "Répondre"}
                  </Button>
                  {review.ownerReply && (
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => deleteReply(review.id)}>
                      Supprimer ma réponse
                    </Button>
                  )}
                  {!review.moderationStatus && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setDialogError("");
                        setReporting({ review, text: "" });
                      }}
                    >
                      Signaler
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={replying !== null} onOpenChange={(open) => !open && setReplying(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{replying?.review.ownerReply ? "Modifier ma réponse" : "Répondre à cet avis"}</DialogTitle>
            <DialogDescription>
              {replying?.review.customerName} : {replying?.review.comment ?? "pas de commentaire"}
            </DialogDescription>
          </DialogHeader>
          {replying && (
            <form id="reply-review" onSubmit={sendReply} noValidate>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="reply-text">Votre réponse (visible par tous)</FieldLabel>
                  <Textarea id="reply-text" maxLength={1000} value={replying.text} onChange={(e) => setReplying({ ...replying, text: e.target.value })} />
                </Field>
                {dialogError && <FieldError>{dialogError}</FieldError>}
              </FieldGroup>
            </form>
          )}
          <DialogFooter>
            <Button type="submit" form="reply-review">
              Publier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={reporting !== null} onOpenChange={(open) => !open && setReporting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Signaler cet avis</DialogTitle>
            <DialogDescription>L&apos;équipe Sérénité RDV décidera de le garder ou de le retirer.</DialogDescription>
          </DialogHeader>
          {reporting && (
            <form id="report-review" onSubmit={sendReport} noValidate>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="report-reason">Motif</FieldLabel>
                  <Textarea id="report-reason" maxLength={500} value={reporting.text} onChange={(e) => setReporting({ ...reporting, text: e.target.value })} />
                </Field>
                {dialogError && <FieldError>{dialogError}</FieldError>}
              </FieldGroup>
            </form>
          )}
          <DialogFooter>
            <Button type="submit" form="report-review">
              Envoyer le signalement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
