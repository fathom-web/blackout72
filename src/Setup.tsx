import { Cite } from "./sources";
import { defaults, type Home } from "./engine";
import { Locator, type LocationProps } from "./Local";
const groups: [string, [keyof Home, string, string[]?][]][] = [
  [
    "Huishouden",
    [
      ["adults", "Volwassenen"],
      ["kids", "Kinderen"],
      ["start", "Beginuur (0–23)"],
      ["pets", "Huisdieren"],
      ["animal", "Soort dier", ["Hond", "Kat", "Anders"]],
      ["petWater", "Liter per dier per dag"],
      ["care", "Extra toegankelijkheid of stroomafhankelijke zorg nodig"],
    ],
  ],
  [
    "Voorraad",
    [
      ["water", "Flessenwater (liter)"],
      ["petFood", "Dierenvoer (porties)"],
      ["food", "Houdbare maaltijdporties"],
      ["cash", "Contant geld (€)"],
      ["medicine", "Medicijnen (dagen)"],
      ["vehicle", "Tank of voertuigaccu (%)"],
      ["draw", "Gebruik flessenwater vanaf uur nul"],
    ],
  ],
  [
    "Woning en energie",
    [
      [
        "house",
        "Woningtype",
        ["Rijtjeshuis", "Appartement", "Twee-onder-een-kap", "Vrijstaand"],
      ],
      ["insulation", "Isolatie", ["Matig", "Gemiddeld", "Goed"]],
      [
        "heat",
        "Verwarming",
        ["Cv-ketel", "Warmtepomp", "Elektrisch", "Stadswarmte"],
      ],
      ["cook", "Koken", ["Elektrisch", "Gas", "Geen"]],
      ["solar", "Zonnepanelen"],
      ["backup", "Bruikbare noodstroom thuisaccu (kWh)"],
      ["load", "Aangesloten vermogen (W)"],
      ["phone", "Telefoon (%)"],
      ["bank", "Bruikbare powerbanks samen (Wh)"],
      ["radio", "Radio op batterijen"],
      ["torch", "Zaklamp"],
      ["cells", "Reservebatterijen"],
    ],
  ],
  [
    "Tijd en weer · voorbeeldwaarden",
    [
      ["sunHours", "Uren daglicht"],
      ["weather", "Weer", ["Helder", "Bewolkt", "Regen"]],
      ["swing", "Afwijking dag en nacht (°C)"],
      ["solarGain", "Maximale zonnewinst (°C)"],
      ["inside", "Binnen bij aanvang (°C)"],
    ],
  ],
  [
    "Koeling, water en sanitair",
    [
      ["cold", "Koelkast bij aanvang (°C)"],
      ["frozen", "Vriezer bij aanvang (°C)"],
      ["doors", "Deur open per dag (keer)"],
      ["appliance", "Isolatie koeling", ["Standaard", "Goed"]],
      ["cookWater", "Van de 3 l voor koken (l/persoon/dag)"],
      ["hygiene", "Hygiëne (l/persoon/dag)"],
      ["otherWater", "Overig (l/persoon/dag)"],
      ["flushLitres", "Water per spoeling (l)"],
      ["buildingPump", "Elektrische drukverhoging in gebouw"],
    ],
  ],
  [
    "Scenarioaannames · 0 uur betekent geen verandering",
    [
      ["outdoor", "Daggemiddelde buiten (°C)"],
      ["tapStop", "Geen kraanwater na (uur)"],
      ["tower", "Geen mobiel bereik na (uur)"],
      ["fixed", "Vaste verbinding buitenshuis blijft werken"],
      ["clinic", "Noodstroom voorbeeldzorgpost (uur, 0 = geen)"],
      ["phoneWatts", "Telefoonverbruik (W)"],
      ["restore", "Netherstel na (uur)"],
      ["congestion", "Netwerkdruk na (uur)"],
      ["pressure", "Drukverlies water na (uur)"],
    ],
  ],
];
export function Setup({
  home,
  update,
  ...props
}: LocationProps & { home: Home; update: (h: Home) => void }) {
  return (
    <>
      <p>
        Controleer het voorbeeld en pas aan wat je weet. Je kunt zonder postcode
        beginnen. De voorbeeldwaarden blijven op dit apparaat. Een postcode gaat
        alleen na Zoeken naar PDOK. De regionale variant gebruikt jouw
        instellingen. Andere scenario’s kunnen enkele waarden vervangen.
      </p>
      <Locator {...props} />
      {groups.map(([group, fields], i) => (
        <details key={group} open={i < 2}>
          <summary>{group}</summary>
          {group === "Voorraad" && (
            <p>
              Bekijk de officiële lijst voor de eerste 72 uur.{" "}
              <Cite id="rijk" />
            </p>
          )}
          <div className="fields">
            {fields.map(([key, label, options]) => {
              const value = home[key],
                change = (v: number | string | boolean) =>
                  update({ ...home, [key]: v });
              const min =
                  (
                    {
                      cold: -10,
                      frozen: -40,
                      inside: -10,
                      outdoor: -50,
                      sunHours: 6,
                      phoneWatts: 0.1,
                      load: 1,
                    } as Record<string, number>
                  )[key] ?? 0,
                max =
                  (
                    {
                      cold: 25,
                      frozen: 0,
                      inside: 45,
                      start: 23,
                      sunHours: 18,
                      swing: 15,
                      solarGain: 20,
                      phoneWatts: 10,
                      cookWater: 3,
                      doors: 100,
                    } as Record<string, number>
                  )[key] ??
                  (label.includes("%")
                    ? 100
                    : key === "outdoor"
                      ? 50
                      : label.includes("(uur)")
                        ? 168
                        : 100000);
              return (
                <label key={key}>
                  {typeof value === "boolean" ? (
                    <>
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={(e) => change(e.target.checked)}
                      />
                      {label}
                    </>
                  ) : (
                    <>
                      {label}
                      {options ? (
                        <select
                          value={value}
                          onChange={(e) => change(e.target.value)}
                        >
                          {options.map((o) => (
                            <option key={o}>{o}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="number"
                          step={
                            [
                              "petWater",
                              "phoneWatts",
                              "cookWater",
                              "hygiene",
                              "otherWater",
                              "flushLitres",
                              "backup",
                              "water",
                              "bank",
                              "cash",
                            ].includes(key)
                              ? "any"
                              : 1
                          }
                          min={min}
                          max={max}
                          defaultValue={value}
                          onChange={(e) => {
                            const el = e.target;
                            if (el.validity.valid)
                              change(
                                el.value === "" ? Math.max(0, min) : +el.value,
                              );
                          }}
                          onBlur={(e) => (e.target.value = String(home[key]))}
                        />
                      )}
                    </>
                  )}
                </label>
              );
            })}
          </div>
        </details>
      ))}
      <button
        onClick={() => {
          update(defaults);
          props.choose("");
          location.hash = "home";
        }}
      >
        Herstel voorbeeld en wis locatie
      </button>
    </>
  );
}
