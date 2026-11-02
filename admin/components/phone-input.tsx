"use client";

import { useState } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { AsYouType, getCountries, getCountryCallingCode, getExampleNumber, isValidPhoneNumber, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";
import examples from "libphonenumber-js/mobile/examples";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { Input } from "@/components/ui/input";

const DEFAULT_COUNTRY: CountryCode = "FR";

interface Country {
  code: CountryCode;
  name: string;
  dial: string;
}

const regionNames = new Intl.DisplayNames(["fr"], { type: "region" });
const COUNTRIES: Country[] = getCountries()
  .map((code) => ({ code, name: regionNames.of(code) ?? code, dial: `+${getCountryCallingCode(code)}` }))
  .sort((a, b) => a.name.localeCompare(b.name, "fr"));
const BY_CODE = new Map(COUNTRIES.map((country) => [country.code, country]));

/** Accents ignored: "cote" finds "Côte d'Ivoire". */
function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

function matches(country: Country, query: string) {
  const search = normalize(query);
  return normalize(country.name).includes(search) || country.dial.includes(search) || country.code.toLowerCase() === search;
}

/** Same library as `phoneSchema` on the API. */
export function isValidPhone(value: string) {
  return isValidPhoneNumber(value);
}

function Flag({ code }: { code: CountryCode }) {
  // Images, not emojis: Windows browsers don't draw flag emojis.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/flags/${code}.svg`} alt="" width={21} height={14} loading="lazy" className="h-3.5 w-[21px] shrink-0 rounded-[2px] object-cover" />;
}

interface PhoneInputProps {
  id?: string;
  /** International format, e.g. "+33612345678". Empty while nothing is typed. */
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
}

/** Phone number: country with its flag and dialing code, then the number. */
export function PhoneInput({ id, value, onChange, autoComplete = "tel" }: PhoneInputProps) {
  const compact = value.replace(/[^\d+]/g, "");
  const parsed = compact ? parsePhoneNumberFromString(compact) : undefined;
  const [picked, setPicked] = useState<CountryCode>(parsed?.country ?? DEFAULT_COUNTRY);
  const [focused, setFocused] = useState(false);

  // A saved number of another country, loaded after the first render, wins over the last choice.
  const pickedDial = `+${getCountryCallingCode(picked)}`;
  const code = compact && !compact.startsWith(pickedDial) && parsed?.country ? parsed.country : picked;
  const country = BY_CODE.get(code) ?? { code, name: code, dial: `+${getCountryCallingCode(code)}` };
  const digits = compact.startsWith(country.dial) ? compact.slice(country.dial.length) : "";

  function emit(nextDigits: string, dial = country.dial) {
    if (!nextDigits) return onChange("");
    const full = `${dial}${nextDigits}`;
    // Removes the leading 0 typed out of habit (06… in France) as soon as the number is complete.
    const number = parsePhoneNumberFromString(full);
    onChange(number?.isPossible() ? number.number : full);
  }

  return (
    <div className="flex w-full min-w-0">
      <Combobox.Root
        items={COUNTRIES}
        value={country}
        onValueChange={(next: Country | null) => {
          if (!next) return;
          setPicked(next.code);
          emit(digits, next.dial);
        }}
        itemToStringLabel={(item: Country) => item.name}
        isItemEqualToValue={(item: Country, selected: Country) => item.code === selected.code}
        filter={matches}
      >
        <Combobox.Trigger
          aria-label={`Pays : ${country.name} (${country.dial}). Changer de pays`}
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-l-lg border border-r-0 border-input bg-transparent px-2 text-sm outline-none hover:bg-muted focus-visible:z-10 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
        >
          <Flag code={code} />
          <span className="tabular-nums">{country.dial}</span>
          <ChevronDownIcon className="size-3.5 text-muted-foreground" aria-hidden />
        </Combobox.Trigger>
        <Combobox.Portal>
          <Combobox.Positioner align="start" sideOffset={4} className="isolate z-50">
            <Combobox.Popup className="flex max-h-80 w-72 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none">
              <div className="border-b p-2">
                <Combobox.Input
                  placeholder="Rechercher un pays ou un indicatif"
                  aria-label="Rechercher un pays ou un indicatif"
                  className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </div>
              <Combobox.Empty className="p-3 text-center text-sm text-muted-foreground empty:hidden">Aucun pays trouvé.</Combobox.Empty>
              <Combobox.List className="min-h-0 flex-1 overflow-y-auto p-1 empty:hidden">
                {(item: Country) => (
                  <Combobox.Item
                    key={item.code}
                    value={item}
                    className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                  >
                    <Flag code={item.code} />
                    <span className="min-w-0 flex-1 truncate">{item.name}</span>
                    <span className="text-muted-foreground tabular-nums">{item.dial}</span>
                    <Combobox.ItemIndicator>
                      <CheckIcon className="size-4" aria-hidden />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
      <Input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete={autoComplete}
        placeholder={getExampleNumber(code, examples)?.formatNational()}
        // Grouped only outside typing: spaces added under the cursor make it jump.
        value={focused ? digits : new AsYouType(code).input(digits)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(event) => emit(event.target.value.replace(/\D/g, ""))}
        className="rounded-l-none focus-visible:z-10"
      />
    </div>
  );
}
