"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { api, errorMessage } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import { toast } from "sonner";

interface Plan {
  plan: string;
  name: string;
  priceMonthly: number;
  currency: string;
  maxShops: number | null;
  maxStaff: number | null;
  trialDays: number;
  features: string[];
}

interface Subscription {
  plan: string;
  status: "trial" | "active" | "past_due" | "canceled";
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
}

const STATUS_LABELS: Record<Subscription["status"], string> = { trial: "Essai gratuit", active: "Actif", past_due: "Paiement en retard", canceled: "Annulé" };

export default function AbonnementPage() {
  const { data: plans, error: plansError } = useApi<Plan[]>("/subscription-plans");
  // No subscription yet: the API answers 404, and the plans are offered to start a trial.
  const { data: subscription, error: subscriptionError, errorStatus, reload } = useApi<Subscription>("/me/subscription");
  const noSubscription = errorStatus === 404;
  const unknown = !subscription && !noSubscription;
  const [error, setError] = useState("");
  const canceled = subscription?.status === "canceled";

  async function choose(plan: string) {
    setError("");
    try {
      if (subscription) await api("/me/subscription/plan", { method: "PATCH", body: { plan } });
      else await api("/me/subscription", { method: "POST", body: { plan } });
      toast.success("Abonnement mis à jour.");
      reload();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function cancel() {
    setError("");
    try {
      await api("/me/subscription/cancel", { method: "POST" });
      toast.success("Abonnement résilié.");
      reload();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Abonnement</h1>
        <p className="text-muted-foreground">Un seul abonnement couvre tous vos établissements.</p>
      </div>
      {(plansError || error || (!noSubscription && subscriptionError)) && <FieldError>{plansError || error || subscriptionError}</FieldError>}
      {!plans && !plansError && <p className="text-muted-foreground">Chargement…</p>}
      {noSubscription && (
        <p role="status" className="rounded-lg border bg-card p-3 text-sm">
          Vous n&apos;avez pas encore d&apos;abonnement : choisissez un plan pour commencer votre essai gratuit.
        </p>
      )}

      {subscription && (
        <Card className="max-w-3xl">
          <CardHeader>
            <CardTitle>
              Votre plan : {plans?.find((plan) => plan.plan === subscription.plan)?.name ?? subscription.plan} <Badge variant={subscription.status === "past_due" || canceled ? "destructive" : "secondary"}>{STATUS_LABELS[subscription.status]}</Badge>
            </CardTitle>
            {subscription.status === "trial" && subscription.trialEndsAt && <CardDescription>Essai gratuit jusqu&apos;au {formatDate(subscription.trialEndsAt)}. Le paiement en ligne n&apos;est pas encore disponible.</CardDescription>}
            {canceled && <CardDescription>Pour reprendre un abonnement, contactez l&apos;équipe Sérénité RDV.</CardDescription>}
          </CardHeader>
          {!canceled && (
            <CardContent>
              <AlertDialog>
                <AlertDialogTrigger render={<Button variant="outline" />}>Résilier l&apos;abonnement</AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Résilier votre abonnement ?</AlertDialogTitle>
                    <AlertDialogDescription>Vous ne pourrez pas le reprendre vous-même : il faudra contacter l&apos;équipe Sérénité RDV.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction variant="destructive" onClick={cancel}>
                      Résilier
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          )}
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {plans?.map((plan) => {
          const current = subscription?.plan === plan.plan;
          return (
            <Card key={plan.plan}>
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <p className="text-2xl font-extrabold">
                  {/* The catalog has no prices yet (api/src/lib/plans.ts). */}
                  {plan.priceMonthly > 0 ? formatMoney(plan.priceMonthly, plan.currency) : "Tarif à venir"}
                  {plan.priceMonthly > 0 && <span className="text-sm font-normal text-muted-foreground"> / mois</span>}
                </p>
                <CardDescription>
                  {plan.maxShops === null ? "Établissements illimités" : `${plan.maxShops} établissement${plan.maxShops > 1 ? "s" : ""}`} · {plan.maxStaff === null ? "équipe illimitée" : `${plan.maxStaff} professionnel${plan.maxStaff > 1 ? "s" : ""}`}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-4">
                <ul className="flex list-inside list-disc flex-col gap-1 text-sm">
                  {plan.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <Button variant={current ? "outline" : "default"} disabled={current || canceled || unknown} onClick={() => choose(plan.plan)}>
                  {current ? "Plan actuel" : subscription ? "Choisir ce plan" : `Essayer ${plan.trialDays} jours`}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}
