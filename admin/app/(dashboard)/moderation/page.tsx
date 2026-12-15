"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminApi, errorMessage } from "@/lib/api";
import { formatStars } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import type { Paginated, ReportedReview } from "@/types/admin";
import { toast } from "sonner";

type Status = "reported" | "kept" | "removed";

/** Reviews reported by the shop owners: an admin keeps or removes them. */
export default function ModerationPage() {
  const [status, setStatus] = useState<Status>("reported");
  const query = useMemo(() => ({ moderationStatus: status, limit: "100" }), [status]);
  const { data, error: loadError, reload } = useApi<Paginated<ReportedReview>>("/admin/avis", query, adminApi);
  const [error, setError] = useState("");

  async function moderate(id: string, decision: "kept" | "removed") {
    setError("");
    try {
      await adminApi(`/admin/avis/${id}/moderation`, { method: "PATCH", body: { decision } });
      toast.success(decision === "kept" ? "Avis conservé." : "Avis retiré.");
      reload();
    } catch (err) {
      setError(errorMessage(err, { 409: "Cet avis a déjà été traité." }));
    }
  }

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Modération</h1>
        <p className="text-muted-foreground">Les avis signalés par les établissements. Un avis retiré n&apos;apparaît plus aux clients.</p>
      </div>

      <Tabs value={status} onValueChange={(value) => setStatus(value)}>
        <TabsList>
          <TabsTrigger value="reported">À traiter</TabsTrigger>
          <TabsTrigger value="kept">Conservés</TabsTrigger>
          <TabsTrigger value="removed">Retirés</TabsTrigger>
        </TabsList>
      </Tabs>
      {(loadError || error) && <FieldError>{loadError || error}</FieldError>}

      {data?.data.length === 0 && <p className="rounded-xl border bg-card p-6 text-center text-muted-foreground">Aucun avis ici.</p>}
      <div className="flex flex-col gap-3">
        {data?.data.map((review) => (
          <Card key={review.id}>
            <CardContent className="flex flex-col gap-2 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span aria-label={`${review.rating} sur 5`} className="font-bold text-warning">
                  {formatStars(review.rating)}
                </span>
                <span className="font-bold">{review.shopName}</span>
                <Badge variant="outline">{review.serviceName}</Badge>
              </div>
              <p>
                <strong>{review.customerName}</strong> : {review.comment ?? "sans commentaire"}
              </p>
              {review.reportReason && <p className="text-muted-foreground">Motif du signalement : {review.reportReason}</p>}
              {review.ownerReply && <p className="text-muted-foreground">Réponse de l&apos;établissement : {review.ownerReply}</p>}
              {status === "reported" && (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => moderate(review.id, "kept")}>
                    Garder
                  </Button>
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={() => moderate(review.id, "removed")}>
                    Retirer
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
