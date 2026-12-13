import { useState, lazy, Suspense } from "react";
import { places, lookup, missing, station, frequencies, valid } from "./geo";
import regions from "./regions.json";
import areas from "./areas.json";
import { nearby, municipal } from "./points";
import { Cite } from "./sources";
const MapView = lazy(() => import("./MapView"));
export type LocationProps = { code: string; choose: (code: string) => void };
export function RadioGuide({ province }: { province: string }) {
  return (
    <p>
      Regionale omroep in je provincie · <b>{station[province]}</b>
      <br />
      FM (MHz) · {frequencies[province]}. Probeer vooraf welke frequentie je
      ontvangt. <Cite id="radio" />
    </p>
  );
}
export function LocalInfo({ code }: { code: string }) {
  const t = places.find((p) => p.code === code);
  const url = t && (regions as Record<string, string>)[t.region];
  return (
    <>
      {t && (
        <>
          <h3>
            {t.name} · {t.province}
          </h3>
          <p>
            {url && t.region !== "Gooi en Vechtstreek" ? (
              <a href={url}>Veiligheidsregio {t.region}</a>
            ) : (
              <>
                Veiligheidsregio {t.region} · directe pagina niet opnieuw te
                controleren
              </>
            )}{" "}
            · <Cite id="region" />
          </p>
          <RadioGuide province={t.province} />
          <small>
            Kaart en gemeentepunt van CBS (2025). Links gecontroleerd op 13
            december 2026. Controleer je regio. Je huishoudgegevens en
            uitvaltijden staan los van de postcode.
          </small>
          {municipal[t.name] ? (
            <p>
              <a href={municipal[t.name]}>
                Crisisinformatie van de gemeente {t.name}
              </a>
            </p>
          ) : (
            <p>
              Voor deze gemeente is nog geen afzonderlijke crisislink
              gecontroleerd.
            </p>
          )}
          {t.name === "Rotterdam" ? (
            <p>
              In Rotterdam werken waterbedrijf Evides en netbeheerder Stedin
              volgens{" "}
              <a href="https://www.evides.nl/over-evides/nieuws-en-media/nieuws/2018/samenwerking-gemeente-rotterdam-stedin-en-evides-succesvol">
                deze publicatie uit 2018
              </a>
              . Controleer de actuele aanbieder op je eigen adres.
            </p>
          ) : (
            <p>
              Drinkwaterbedrijf en elektriciteitsnetbeheerder zijn voor dit
              adres niet geverifieerd. Controleer je eigen contract of factuur.
            </p>
          )}
        </>
      )}
      {!t && (
        <p>
          Kies je gemeente bij <a href="#omgeving">In je buurt</a> of kijk bij{" "}
          <Cite id="region" />.
        </p>
      )}
      <h3>Noodsteunpunten</h3>
      {nearby(t?.name).map((p) => (
        <article key={p.name}>
          <b>Historische oefening · {p.name}</b>
          <p>
            {p.address} · gemeente {p.town}
          </p>
          <p>{p.purpose}</p>
          <p>
            Activering onbekend. Ga hier niet op basis van deze oefening
            naartoe.
          </p>
          <a href={p.source}>Gemeentelijke publicatie van {p.published}</a> ·{" "}
          <a href={p.addressSource}>Adres</a>
          <p>Gecontroleerd op {p.verified}</p>
        </article>
      ))}
      <p>
        {nearby(t?.name).length
          ? "Geen actuele openstelling geverifieerd. Raadpleeg de gemeente."
          : missing}{" "}
        <Cite id="aid" />
      </p>
    </>
  );
}
export function Locator({ code, choose }: LocationProps) {
  const [msg, set] = useState("");
  const [stats, show] = useState<number[]>();
  const [busy, wait] = useState(false);
  return (
    <>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          show(undefined);
          const value = String(new FormData(e.currentTarget).get("postcode"));
          if (!valid(value)) {
            set("Gebruik bijvoorbeeld 1012 of 1012 JS.");
            return;
          }
          show((areas as Record<string, number[]>)[value.trim().slice(0, 4)]);
          wait(true);
          set("Postcode zoeken…");
          try {
            choose(await lookup(value));
            set(
              "Controleer de gevonden gemeente. Vooral bij vier cijfers zijn meerdere uitkomsten mogelijk.",
            );
          } catch (error) {
            choose("");
            set(
              error instanceof Error && error.message === "Meerdere gemeenten"
                ? "Deze cijfers horen bij meerdere gemeenten. Voeg twee letters toe of kies zelf je gemeente."
                : "Geen resultaat of PDOK niet bereikbaar. Vul de postcode met letters in of kies zelf een gemeente.",
            );
          } finally {
            wait(false);
          }
        }}
      >
        <div className="row">
          <label>
            Postcode
            <input
              name="postcode"
              placeholder="1234 AB"
              maxLength={7}
              autoComplete="off"
            />
          </label>
          <button disabled={busy}>Zoeken</button>
          <label>
            Of kies je gemeente
            <select
              disabled={busy}
              value={code}
              onChange={(e) => {
                choose(e.target.value);
                show(undefined);
                set("");
              }}
            >
              <option value="">Geen gemeente</option>
              {places.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <small>
          Alleen bij zoeken gaat je postcode naar PDOK. We bewaren alleen je
          gemeentekeuze op dit apparaat.
        </small>
        <p role="status">{msg}</p>
      </form>
      {stats && (
        <p>
          Viercijferig postcodegebied · omgevingsadressendichtheid {stats[0]}{" "}
          adressen per km² · {stats[1]} woningen. Gebiedscijfers zeggen niets
          over jouw woning. <Cite id="area" />
        </p>
      )}
    </>
  );
}
export function Local(props: LocationProps) {
  return (
    <>
      <Locator {...props} />
      <Suspense fallback="Kaart laden…">
        <MapView {...props} />
      </Suspense>
      <LocalInfo code={props.code} />
      <button onClick={() => window.print()}>
        Lokale informatie afdrukken of opslaan als pdf
      </button>
    </>
  );
}
