"use client";

import { Moon, Sun } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const LANGUAGES = [
  { value: "fr", label: "Français" },
  { value: "en", label: "English" },
];

/** Language and theme: shown for now, the interface stays in French and in the light theme. */
export function DisplayPreferencesCard() {
  const [language, setLanguage] = useState("fr");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Affichage</CardTitle>
        <CardDescription>Langue et apparence de votre espace.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="display-language">Langue</FieldLabel>
            <Select items={LANGUAGES} value={language} onValueChange={(value) => value && setLanguage(value)}>
              <SelectTrigger id="display-language" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {language === "en" && <FieldDescription>La version anglaise sera bientôt disponible.</FieldDescription>}
          </Field>
          <Field>
            <FieldLabel>Thème</FieldLabel>
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Thème">
              <Button type="button" role="radio" aria-checked={theme === "light"} variant={theme === "light" ? "default" : "outline"} onClick={() => setTheme("light")}>
                <Sun /> Clair
              </Button>
              <Button type="button" role="radio" aria-checked={theme === "dark"} variant={theme === "dark" ? "default" : "outline"} onClick={() => setTheme("dark")}>
                <Moon /> Sombre
              </Button>
            </div>
            {theme === "dark" && <FieldDescription>Le thème sombre sera bientôt disponible.</FieldDescription>}
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
