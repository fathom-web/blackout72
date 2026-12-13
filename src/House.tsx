import { useState } from "react";
import {
  BatteryCharging,
  Car,
  GlassWater,
  Radio,
  Refrigerator,
  Router,
  Smartphone,
  Snowflake,
  SolarPanel,
  Thermometer,
  Toilet,
  Utensils,
  Zap,
  ShowerHead,
  Flame,
  Tv,
  CookingPot,
  Droplets,
  Pill,
  Flashlight,
  Battery,
  PawPrint,
} from "lucide-react";
import { fmt, type State } from "./engine";
import { services } from "./domains";
import { Warmth } from "./Story";
import { Cite } from "./sources";
export function Phone({ s }: { s: State }) {
  const [mode, choose] = useState(0);
  const notes = [
    "Voor glasvezel en kabel hebben router en modem voeding nodig. Een werkend wifisignaal zegt niets over het netwerk daarachter.",
    "Ook met een opgeladen toestel kunnen 4G en 5G traag of onbereikbaar zijn. Drukte en lokale noodvoeding verschillen.",
    "Bellen en sms gebruiken het mobiele netwerk. Een verzonden bericht komt mogelijk later aan. Spreek vooraf een ontmoetingsplek af.",
    "NL-Alert kan je missen als het toestel uitstaat of geen bereik heeft. Stem een batterijradio vooraf af op de regionale omroep.",
  ];
  if (s.h.noMobile)
    return (
      <section>
        <h2>Zonder smartphone</h2>
        <p>
          Stem een radio op batterijen af op de regionale omroep. Spreek met een
          buur af hoe je nieuws hoort. <Cite id="radio" />
        </p>
        <a href="#plan">Schrijf je contactafspraken op</a>
      </section>
    );
  return (
    <div className="phoneRow">
      <div className="phone">
        <b>
          {s.timeText} · {s.percent}%
        </b>
        <meter min={0} max={100} value={s.phone} aria-label="Telefoonaccu" />
        <strong>{s.phone > 0 ? s.mobile : "Telefoon leeg"}</strong>
        <small>
          {s.supply} {s.charging ? " · laadt" : ""}
        </small>
        {[
          "Wifi · " + (s.power ? "aan" : "uit"),
          "4G / 5G",
          "Bellen en sms",
          "Informatie",
        ].map((m, i) => (
          <button key={i} aria-pressed={i === mode} onClick={() => choose(i)}>
            {m}
          </button>
        ))}
      </div>
      <div>
        <h3>
          {
            ["Vast internet", "Mobiele data", "Telefonie", "Alternatieven"][
              mode
            ]
          }
        </h3>
        <b>
          {
            [
              s.fixedOnline ? "Verbinding mogelijk" : "Geen vaste toegang",
              s.phone ? s.mobile : "Toestel uit",
              s.phone ? s.mobile : "Toestel uit",
              s.radio,
            ][mode]
          }
        </b>
        <p>{notes[mode]}</p>
        <p>
          {s.supply} · {s.percent}% · {fmt(s.h.phoneWatts)} W.{" "}
          {s.bankLinked
            ? s.charging
              ? "De powerbank voedt de telefoon en laadt de accu op."
              : "De powerbank houdt de telefoon vol."
            : s.power
              ? "De huisvoeding neemt het verbruik over."
              : s.bank > 0
                ? "Bij 20% gaat de powerbank aan."
                : "Geen powerbankreserve."}
        </p>
        <p>
          Powerbank · {fmt(s.bank)} van {fmt(s.h.bank)} Wh.{" "}
          {isFinite(s.endBank) ? "Leeg rond uur " + fmt(s.endBank) + "." : ""}{" "}
          <a href="#kennisbank">Zo rekenen we met energie</a>
        </p>
        <Cite id={mode === 3 ? "radio" : "telecom"} />
      </div>
    </div>
  );
}
export function House({ s }: { s: State }) {
  const [id, pick] = useState(0);
  const { h, power } = s;
  const on = power ? "Gevoed" : "Zonder stroom";
  const items = [
    [
      "Meterkast",
      57,
      71,
      0,
      Zap,
      s.grid ? "Net hersteld" : power ? "Op accu" : "Geen netspanning",
      power,
    ],
    [
      "Koelkast",
      23,
      71,
      5,
      Refrigerator,
      fmt(s.fridge) + " °C · gestart op " + h.cold + " °C",
      power,
    ],
    [
      "Vriezer",
      23,
      83,
      5,
      Snowflake,
      fmt(s.freezer) + " °C · gestart op " + h.frozen + " °C",
      power,
    ],
    ["Kraan", 32, 75, 2, GlassWater, s.tap, s.tap !== "Geen toevoer"],
    [
      "Toilet",
      40,
      56,
      3,
      Toilet,
      fmt(s.flush) + " l spoelvraag · " + s.sanitation,
      s.reservoir > 0,
    ],
    [
      "Thermostaat",
      59,
      52,
      9,
      Thermometer,
      fmt(s.room) + " °C · gestart op " + h.inside + " °C",
      power,
    ],
    [
      "Telefoon",
      81,
      53,
      11,
      Smartphone,
      h.noMobile
        ? "Geen smartphone"
        : s.percent + "% van aanvankelijk " + h.phone + "%",
      s.phone > 0,
    ],
    [
      "Router",
      61,
      30,
      10,
      Router,
      s.fixedOnline
        ? "Internet mogelijk"
        : power
          ? "Alleen lokaal wifi"
          : "Wifi uit",
      power,
    ],
    [
      "Voorraadkast",
      32,
      84,
      5,
      Utensils,
      fmt(s.food) + " van " + h.food + " porties",
      s.food > 0,
    ],
    ["Radio", 87, 81, 8, Radio, s.radio, s.radioOn],
    [
      "Thuisaccu",
      57,
      84,
      0,
      BatteryCharging,
      fmt(s.battery) + " van " + h.backup + " kWh",
      s.battery > 0,
    ],
    [
      "Zonnepanelen",
      32,
      14,
      0,
      SolarPanel,
      h.solar
        ? "Geen noodstroom uit panelen in dit voorbeeld"
        : "Geen panelen opgegeven",
      h.solar && s.grid,
    ],
    [
      "Voertuig",
      7,
      79,
      4,
      Car,
      h.vehicle + "% · geen ritten berekend",
      h.vehicle > 0,
    ],
    [
      "Douche",
      24,
      48,
      3,
      ShowerHead,
      s.tap + " · warm water " + (power ? "onzeker" : "niet aangenomen"),
      power && s.tap !== "Geen toevoer",
    ],
    ["Verwarming", 54, 22, 9, Flame, h.heat + " · " + on, power],
    ["Televisie", 87, 72, 8, Tv, on, power],
    [
      "Kookplaat",
      40,
      76,
      5,
      CookingPot,
      h.cook +
        " · " +
        (h.cook === "Elektrisch"
          ? on
          : h.cook === "Gas"
            ? "ontsteking onzeker"
            : "niet beschikbaar"),
      h.cook === "Elektrisch" && power,
    ],
    [
      "Drinkwater",
      35,
      31,
      2,
      Droplets,
      fmt(s.water) + " van " + fmt(h.water) + " l",
      s.water > 0,
    ],
    [
      "Medicijnkast",
      33,
      44,
      6,
      Pill,
      h.medicine + " dagen opgegeven · controleer bewaaradvies",
      h.medicine > 0,
    ],
    [
      "Zaklamp",
      73,
      31,
      8,
      Flashlight,
      h.torch
        ? "Aanwezig · " + (h.cells ? "extra batterijen" : "geen reserve")
        : "Niet opgegeven",
      h.torch,
    ],
    [
      "Powerbanks",
      74,
      83,
      11,
      Battery,
      fmt(s.bank) + " van " + h.bank + " Wh",
      s.bank > 0,
    ],
    [
      "Dierenvoorraad",
      65,
      88,
      5,
      PawPrint,
      h.pets
        ? fmt(s.petRemaining) +
          " van " +
          h.petFood +
          " porties · " +
          fmt(s.demands.pet) +
          " l per dag"
        : "Geen dieren",
      s.petRemaining > 0 && !!h.pets,
    ],
  ] as const;
  const [title, , , index, , status, active] = items[id];
  const note: Record<number, string> = {
    1: "Isolatie en deurgebruik bepalen mede hoe snel de koeling verandert.",
    2: "De inhoud en het openen van de deur beïnvloeden de opwarming.",
    3: "De leiding kan ook bij stroomuitval onder druk blijven.",
    4: "Spoelen vraagt apart water. Een gebouwpomp kan uitvallen.",
    6: h.noMobile
      ? "Maak afspraken die ook zonder telefoon werken."
      : "Zonder laadbron wordt de resterende lading bepalend.",
    7: "Een modem op noodstroom helpt alleen bij een werkende vaste verbinding.",
    8: "Houdbare porties kunnen bruikbaar blijven zonder koeling.",
    9: "De werkelijke luistertijd hangt af van batterijen en gebruik.",
    10: "Alleen bruikbare noodcapaciteit telt. De belasting bepaalt de looptijd.",
    11: "Sommige installaties leveren apart noodvermogen. Laat de mogelijkheden vooraf controleren.",
    13: "Voor een warme douche zijn zowel druk als warmte nodig.",
    15: "Ook met stroom kan het signaal ontbreken.",
    16: "Kies ook eten dat zonder koken te gebruiken is.",
    17: "Water in flessen is onafhankelijk van de leidingdruk.",
    18: "Sommige middelen vragen koeling. Overleg vooraf met je apotheek.",
    19: "De zaklamp werkt onafhankelijk van het net als de batterijen vol zijn.",
    20: "Een grotere bruikbare capaciteit in Wh geeft meer laadreserve.",
    21: "Dieren kunnen andere hoeveelheden nodig hebben. Controleer je eigen voorraad.",
  };
  return (
    <section>
      <div className="cut">
        <div
          className="doll"
          role="group"
          aria-label="Schuif voor alle kamers"
          tabIndex={0}
        >
          <div className={"model " + (power ? "" : "unlit")}>
            <img
              src="./woning.webp"
              alt="Doorsnede met zolder, badkamer, slaapkamer, keuken en woonkamer"
            />
            {items.map(([name, x, y, , Icon, , ok], i) => (
              <button
                key={name}
                id={"object-" + i}
                className={ok ? "available" : "inactive"}
                title={name}
                aria-label={name === "Telefoon" ? "Telefoon bekijken" : name}
                aria-pressed={i === id}
                style={{ left: x + "%", top: y + "%" }}
                onClick={() => pick(i)}
              >
                <Icon size={17} />
              </button>
            ))}
          </div>
        </div>
        <div className="inspector">
          <label>
            Bekijk een voorwerp
            <select
              value={id}
              onChange={(e) => {
                pick(+e.target.value);
                document
                  .getElementById("object-" + e.target.value)
                  ?.scrollIntoView({ block: "nearest", inline: "center" });
              }}
            >
              {items.map(([n], i) => (
                <option value={i} key={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <h3>{title}</h3>
          <b>{status}</b>
          <p>
            {[0, 1, 2, 5, 7, 14, 15, 16].includes(id)
              ? power
                ? "Voeding beschikbaar in dit scenario."
                : "Sinds de uitval geen voeding meer uit het net."
              : active
                ? "Beschikbaar volgens invoer of model."
                : "Beschikbaarheid beperkt of onbekend."}{" "}
            {note[id]}
          </p>
          {id === 1 || id === 2 ? (
            <>
              <meter
                aria-label="Geschatte temperatuur"
                min={-40}
                max={50}
                value={id === 1 ? s.fridge : s.freezer}
              />
              <p>
                Geen meting. Bepaal voedselveiligheid nooit met dit model. Meet
                de temperatuur en volg het productadvies.
              </p>
              <Cite id="food" />
            </>
          ) : (
            <>
              <p>{services(s)[index][2]}</p>
              <Cite
                id={
                  index === 6
                    ? "help"
                    : index === 10 || index === 11
                      ? "telecom"
                      : index === 8
                        ? "radio"
                        : index === 2 || index === 3
                          ? "drink"
                          : index === 5
                            ? "kit"
                            : "power"
                }
              />
            </>
          )}
          <small>
            Modeluitkomst · de echte toestand hangt af van apparatuur en
            gebruik. De getekende woning is een voorbeeld.
          </small>
        </div>
      </div>
      {id === 6 && <Phone s={s} />}
      {[5, 14, 16].includes(id) && <Warmth s={s} />}
      {id === 11 && (
        <p>
          Ook bij zon rekenen we geen stroom van je panelen. Vraag de
          installateur of je systeem los van het net mag en kan werken.{" "}
          <Cite id="solar" />
        </p>
      )}
      {id === 18 && (
        <p>
          Vraag de apotheek wat nodig is als de koeling stopt.{" "}
          <Cite id="help" />
        </p>
      )}
      <details>
        <summary>Andere apparaten, toegang en hulp</summary>
        <p>
          In deze voorbeeldwoning{" "}
          {power ? "is stroom mogelijk" : "is er geen netstroom"}. Wat je eigen
          apparaat doet, hangt af van de installatie en een eventuele accu.
        </p>
        <p>
          <b>Licht, laptop, deurbel en alarm.</b> Verlichting of een deurbel op
          netstroom kan uitvallen. Een laptop of alarm met eigen accu kan nog
          werken. Controleer vooraf de handleiding. Leg een zaklamp klaar.{" "}
          <Cite id="kit" />
        </p>
        <p>
          <b>Boiler, cv en warmtepomp.</b> Een elektrische boiler warmt zonder
          stroom niet bij. Ook een cv-ketel op gas kan stroom nodig hebben voor
          de bediening en pomp. Een warmtepomp vraagt stroom.{" "}
          <Cite id="power" />
        </p>
        <p>
          <b>Lift en garagedeur.</b> Elektrische bediening kan stoppen. Vraag
          vooraf aan de beheerder hoe je veilig naar buiten kunt.{" "}
          <Cite id="plan" />
        </p>
        <p>
          <b>Medische hulpmiddelen.</b> Reken niet op een gewone powerbank.
          Vraag je leverancier en zorgverlener om een passend plan voor
          stroomuitval. <Cite id="help" />
        </p>
      </details>
    </section>
  );
}
