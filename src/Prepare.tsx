import { useState, useRef } from "react";
import { ArrowRight, Printer } from "lucide-react";
import { fmt, names, simulate, type Home } from "./engine";
import { Cite } from "./sources";
import {
  basics,
  prompts,
  statuses,
  supplies,
  type Book,
  type Item,
} from "./preparation";
import { RadioGuide } from "./Local";
import { places } from "./geo";
export { emptyBook, type Book } from "./preparation";
type Props = {
  home: Home;
  update: (v: Home) => void;
  book: Book;
  write: (v: Book) => void;
  confirmed: string[];
  mark: (keys: string[]) => void;
  code: string;
};
const questions = [
  ["adults", "Volwassenen"],
  ["kids", "Kinderen (ook baby’s)"],
  ["pets", "Huisdieren"],
  ["petWater", "Liter per dier per dag"],
  ["petFood", "Dierenvoer (porties)"],
  ["water", "Flessenwater (liter)"],
  ["food", "Houdbare maaltijdporties"],
  ["cash", "Contant geld (€)"],
  ["bank", "Powerbanks samen (Wh)"],
  ["floor", "Verdieping (0 is begane grond)"],
] as const;
const visibleQuestions = (h: Home) =>
  questions.filter(
    ([k]) =>
      !((k === "petWater" || k === "petFood") && !h.pets) &&
      !(k === "bank" && h.noMobile),
  );
const flags = [
  ["baby", "Baby in huis (tel mee als kind)"],
  ["noMobile", "Geen smartphone"],
  ["lift", "Lift nodig"],
  ["care", "Elektrisch hulpmiddel of extra hulp nodig"],
  ["coldMeds", "Medicijnen die koel moeten blijven"],
] as const;
export function Print() {
  return (
    <button className="primary printAction" onClick={() => window.print()}>
      <Printer size={18} /> Afdrukken of opslaan als pdf
    </button>
  );
}
function Safety({ h }: { h: Home }) {
  return (
    <section className="safety">
      <h3>Wat vraagt extra aandacht?</h3>
      {(h.care || h.coldMeds) && (
        <p>
          <strong>Maak eerst afspraken over zorg.</strong> Vraag de leverancier
          naar een alternatief voor je hulpmiddel. Bespreek koeling van
          medicijnen met je apotheek. Volg het advies van je zorgverlener.{" "}
          <Cite id="help" />
        </p>
      )}
      {h.baby && (
        <p>
          Houd rekening met babyvoeding, schoon water en luiers. Tel een baby
          één keer mee bij de kinderen. <Cite id="reserve" />
        </p>
      )}
      {(h.lift || h.floor > 0 || h.house === "Appartement") && (
        <p>
          Op verdieping {h.floor} kan een stilstaande lift gevolgen hebben.
          Spreek met de beheerder en een bekende af hoe hulp je bereikt.{" "}
          <Cite id="plan" />
        </p>
      )}
      {h.noMobile && (
        <p>
          Geen smartphone? Noteer je regionale radiozender op papier. Spreek een
          vast tijdstip af om elkaar te zien. <Cite id="radio" />
        </p>
      )}
      <p>
        Woon je alleen, ben je op leeftijd of heb je hulp nodig? Spreek af wie
        even langskomt. Je hoeft dit niet alleen te regelen. <Cite id="talk" />
      </p>
      <p>
        Heb je weinig geld? Begin met wat je al hebt. Schrijf nummers op papier
        en bespreek welke spullen je kunt delen. <Cite id="help" />
      </p>
    </section>
  );
}
function Numbers({ home: h }: { home: Home }) {
  const s = simulate(h, names[0], 0);
  if (!s.people) return <p role="alert">Voeg minstens één persoon toe.</p>;
  return (
    <div className="results">
      <h2>
        Voor {s.people} {s.people === 1 ? "persoon" : "personen"}
      </h2>
      <p>
        Advies voor drie dagen · {s.people} × 3 liter × 3 dagen ={" "}
        <strong>{s.peopleWater} liter water.</strong> Je hebt {fmt(h.water)}{" "}
        liter.
      </p>
      <strong className="answer">
        {s.peopleShort
          ? "Nog " + fmt(s.peopleShort) + " liter voor mensen"
          : "Genoeg water volgens het advies voor mensen"}
      </strong>
      {h.pets > 0 && (
        <p>
          Voor dieren komt daar volgens je schatting{" "}
          <strong>{fmt(s.demands.pet * 3)} liter</strong> bij. Met dieren moet
          je nog {fmt(s.need[3])} liter aanvullen.
        </p>
      )}
      <p>
        Dit is een voorraadadvies voor drinken en koken. Water om te wassen of
        het toilet door te spoelen komt daar nog bij. <Cite id="kit" />
      </p>
      <h3>Contant geld</h3>
      <p>
        Richtbedrag <strong>€ {s.cashAdvice}</strong> (€ 70 per volwassene en €
        30 per kind). Je hebt € {fmt(h.cash)}.{" "}
        {h.cash < s.cashAdvice
          ? "Verschil € " +
            fmt(s.cashAdvice - h.cash) +
            ". Bouw dit rustig op als dat kan."
          : "Controleer of je ook kleingeld hebt."}{" "}
        <Cite id="cash" /> · <Cite id="payment" />
      </p>
      <h3>Houdbare maaltijden</h3>
      <p>
        Bij drie porties per dag heb je voor drie dagen {s.people * 9} porties
        nodig. Je hebt er {h.food}. Nog aan te vullen in dit voorbeeld{" "}
        <strong>{Math.max(0, s.people * 9 - h.food)} porties</strong>. Kijk wat
        je zonder koken kunt eten. <Cite id="reserve" />
      </p>
    </div>
  );
}
function Quick(p: Props) {
  const { home: h, confirmed, update, book, write } = p;
  const result = useRef<HTMLElement>(null);
  const fields = visibleQuestions(h);
  return (
    <>
      <p className="introText">
        Kijk eerst wat je al hebt. Pas het voorbeeld aan. De bedragen en
        hoeveelheden veranderen meteen mee.
      </p>
      <div className="checkGrid">
        <div>
          <h2>Wie zijn er thuis?</h2>
          <div className="shortFields">
            {fields.map(([k, label]) => (
              <label key={k + "-" + (k === "kids" && h.baby)}>
                {label}
                <small>
                  {confirmed.includes(k) ? "Eigen invoer" : "Voorbeeld"}
                </small>
                <input
                  aria-label={label}
                  type="number"
                  inputMode={
                    ["water", "cash", "bank", "petWater"].includes(k)
                      ? "decimal"
                      : "numeric"
                  }
                  min={0}
                  max={100000}
                  step={
                    ["water", "cash", "bank", "petWater"].includes(k)
                      ? "any"
                      : 1
                  }
                  defaultValue={h[k]}
                  onChange={(e) => {
                    if (e.target.validity.valid)
                      update({ ...h, [k]: Number(e.target.value) });
                  }}
                  onBlur={(e) => {
                    if (!e.target.validity.valid) e.target.reportValidity();
                    e.target.value = String(h[k]);
                  }}
                />
              </label>
            ))}
          </div>
          <button
            className="jumpResults"
            onClick={() => {
              result.current?.focus();
              result.current?.scrollIntoView({ block: "start" });
            }}
          >
            Bekijk mijn hoeveelheden
          </button>
          <div className="ticklist">
            {flags.map(([k, label]) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={h[k]}
                  onChange={(e) => update({ ...h, [k]: e.target.checked })}
                />
                {label}
              </label>
            ))}
          </div>
          <button
            onClick={() =>
              p.mark(
                Array.from(new Set([...confirmed, ...fields.map(([k]) => k)])),
              )
            }
          >
            Deze getallen kloppen
          </button>
          <p>
            <a href="#instellen">Woning, koken en andere gegevens aanpassen</a>
          </p>
          <h2>Wat heb je geregeld?</h2>
          <div className="ticklist">
            {(Object.keys(basics) as (keyof typeof basics)[]).map((k) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={h[k]}
                  onChange={(e) => update({ ...h, [k]: e.target.checked })}
                />
                {basics[k]}
              </label>
            ))}
          </div>
          {["cold", "warm", "medical", "wash", "contact", "help"].map(
            (id, i) => (
              <label className="checkLine" key={id}>
                {
                  [
                    "Eten zonder koken",
                    "Warme kleding of dekens",
                    "Medicijnen en hulpmiddelen",
                    "Spullen voor hygiëne",
                    "Contact zonder telefoon",
                    "Hulp in de buurt",
                  ][i]
                }
                <select
                  value={book.items[id]?.state || "Onbekend"}
                  onChange={(e) =>
                    write({
                      ...book,
                      items: {
                        ...book.items,
                        [id]: {
                          ...book.items[id],
                          state: e.target.value as Item["state"],
                        },
                      },
                    })
                  }
                >
                  {statuses.map((st) => (
                    <option key={st}>{st}</option>
                  ))}
                </select>
              </label>
            ),
          )}
        </div>
        <aside
          ref={result}
          tabIndex={-1}
          aria-label="Hoeveelheden voor je huishouden"
        >
          <Numbers home={h} />
        </aside>
      </div>
      <Safety h={h} />
      <p>
        De ingevulde waarden staan alleen in deze browser.{" "}
        <a href="#over">Privacy en wissen</a>
      </p>
      <p>
        <Cite id="rijk" />
      </p>
      <a className="primary" href="#pakket">
        Naar mijn noodpakket <ArrowRight />
      </a>
    </>
  );
}
function List(p: Props & { readOnly?: boolean }) {
  const { home: h, update, book, write, readOnly } = p;
  const [extra, set] = useState("");
  const items = supplies(h, book, p.confirmed);
  const missing = items.filter(
    (row) =>
      row.status === "Nog regelen" || row.status === "Extra aandacht nodig",
  );
  const pending = items.filter((row) => row.status === "Onbekend");
  const patch = (id: string, v: Item) =>
    write({
      ...book,
      items: { ...book.items, [id]: { ...book.items[id], ...v } },
    });
  return (
    <>
      <section className="shopping">
        <h2>Mijn boodschappenlijst</h2>
        <p>
          Controleer eerst wat je al hebt of kunt delen. Begin klein. Controleer
          je voorraad ieder halfjaar. Porties en water voor dieren zijn eigen
          schattingen. <Cite id="kit" />
        </p>
        {missing.length ? (
          <ul>
            {missing.map((row) => (
              <li key={row.id}>
                <strong>{row.label}</strong>
                {row.amount ? " · " + row.amount : ""}
                {row.expired ? " · controleer de datum" : ""}
                {row.item.note ? " · " + row.item.note : ""}
              </li>
            ))}
          </ul>
        ) : (
          <p>Er staan nog geen tekorten of aandachtspunten op de lijst.</p>
        )}
        {pending.length > 0 && (
          <p>
            Nog na te kijken ·{" "}
            {pending.map((row) => row.label.toLowerCase()).join(", ")}.
          </p>
        )}
      </section>
      <h2>Mijn controlelijst</h2>
      {!readOnly && (
        <p>
          Vink af wat je hebt. Kies ‘Nog regelen’ voor je boodschappenlijst.
          Hoeveelheden pas je aan in <a href="#voorbereiding">de check</a>. Een
          tekort blijft zichtbaar totdat je de voorraad wijzigt.
        </p>
      )}
      {items.map(({ label, item, status, id, linked, expired, amount }) => (
        <div className="kitRow" key={id}>
          {readOnly ? (
            <strong>{label}</strong>
          ) : (
            <label>
              <input
                type="checkbox"
                checked={status === "Geregeld"}
                disabled={Boolean(
                  amount || expired || (id === "bank" && h.noMobile),
                )}
                onChange={(e) => {
                  const done = e.target.checked;
                  if (linked) update({ ...h, [id]: done });
                  patch(id, { state: done ? "Geregeld" : "Nog regelen" });
                }}
              />
              {label}
            </label>
          )}
          <span>
            {readOnly || amount || expired || (id === "bank" && h.noMobile) ? (
              status
            ) : (
              <select
                aria-label={"Status van " + label}
                value={status}
                onChange={(e) => {
                  const state = e.target.value as Item["state"];
                  if (linked) update({ ...h, [id]: state === "Geregeld" });
                  patch(id, { state });
                }}
              >
                {statuses
                  .filter(
                    (st) =>
                      !linked ||
                      st === "Geregeld" ||
                      st === "Nog regelen" ||
                      (!p.confirmed.includes(id) && st === "Onbekend"),
                  )
                  .map((st) => (
                    <option key={st}>{st}</option>
                  ))}
              </select>
            )}
            {expired ? " · datum verstreken" : ""}
            {amount ? " · " + amount : ""}
          </span>
          <small className={readOnly ? "" : "printOnly"}>
            {item.date} {item.note}
          </small>
          {!readOnly && (
            <details>
              <summary>Datum en opmerkingen</summary>
              <label>
                Houdbaar tot
                <input
                  type="date"
                  value={item.date || ""}
                  onChange={(e) => patch(id, { date: e.target.value })}
                />
              </label>
              <label>
                Opmerking
                <input
                  maxLength={150}
                  value={item.note || ""}
                  onChange={(e) => patch(id, { note: e.target.value })}
                />
              </label>
              {id.startsWith("extra") && (
                <button
                  onClick={() => {
                    const extras = book.extras.slice(),
                      next = { ...book.items };
                    const index = Number(id.slice(5));
                    extras.splice(index, 1);
                    for (let i = index; i < extras.length; i++)
                      next["extra" + i] = book.items["extra" + (i + 1)];
                    delete next["extra" + extras.length];
                    write({ ...book, extras, items: next });
                  }}
                >
                  Verwijder dit product
                </button>
              )}
            </details>
          )}
        </div>
      ))}
      {!readOnly && (
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            if (!extra.trim()) return;
            write({
              ...book,
              extras: [...book.extras, extra.trim()],
              items: {
                ...book.items,
                ["extra" + book.extras.length]: { state: "Nog regelen" },
              },
            });
            set("");
          }}
        >
          <label>
            Eigen product
            <input
              value={extra}
              maxLength={80}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <button>Toevoegen</button>
        </form>
      )}
      <p>
        <Cite id="rijk" />
      </p>
    </>
  );
}
function Plan({
  book,
  write,
  code,
  part,
}: { part: "plan" | "samen" | "all" } & Props) {
  const town = places.find((t) => t.code === code);
  return (
    <section className="planPaper">
      {part === "all" && <h2>Mijn noodplan</h2>}
      <p>
        Volg bij een echte storing de instructies van overheid en hulpdiensten.
        Bij acuut gevaar bel je 112. <Cite id="power" />
      </p>
      {town ? (
        <RadioGuide province={town.province} />
      ) : (
        part === "plan" && (
          <p>
            <a href="#omgeving">
              Kies je gemeente voor de radiofrequenties op dit blad.
            </a>
          </p>
        )
      )}
      {prompts.map(([id, question, hint], i) =>
        part !== "all" && i >= 9 !== (part === "samen") ? null : (
          <div key={id} className="prompt">
            <label>
              {question}
              <small>{hint}</small>
              {part !== "all" && (
                <textarea
                  rows={2}
                  maxLength={360}
                  value={book.answers[id] || ""}
                  onChange={(e) =>
                    write({
                      ...book,
                      answers: { ...book.answers, [id]: e.target.value },
                    })
                  }
                />
              )}
            </label>
            <div
              className={part === "all" ? "answerText" : "answerText printOnly"}
            >
              {book.answers[id] || "Nog in te vullen"}
            </div>
          </div>
        ),
      )}
      <p>
        <Cite id="plan" /> · <Cite id="talk" />
      </p>
    </section>
  );
}
export function Summary(p: Props) {
  const { home: h, book: b } = p;
  const samples = visibleQuestions(h)
    .filter(([k]) => !p.confirmed.includes(k))
    .map(([, label]) => label.toLowerCase());
  return (
    <>
      <p>
        Samengesteld op {new Date().toLocaleDateString("nl-NL")} · Persoonlijke
        oefening. Controleer voorbeeldwaarden voordat je dit document gebruikt.
      </p>
      <p>
        {h.adults} volwassenen en {h.kids} kinderen · {h.house} · {h.pets}{" "}
        huisdieren · {h.cook} koken · {h.heat}.{" "}
        <a href="#voorbereiding">Check aanpassen</a>
      </p>
      {samples.length > 0 && (
        <p>
          <b>Nog te controleren in de 72-uurscheck</b> · {samples.join(", ")}.
        </p>
      )}
      <Print />
      <h2>Vandaag regelen</h2>
      <ul>
        {!h.plan && <li>Spreek een plek en tijd af, ook zonder telefoon.</li>}
        {["contact", "help"].map((k, i) => (
          <li key={k}>
            {i ? "Hulp in de buurt" : "Contact zonder telefoon"} ·{" "}
            {b.items[k]?.state ?? "Onbekend"}
          </li>
        ))}
        <li>
          {h.radio ? "Test je radio" : "Regel toegang tot een radio"} en noteer
          de regionale zender.
        </li>
        <li>
          {h.torch && h.cells
            ? "Test de zaklamp."
            : "Controleer verlichting en batterijen."}
        </li>
      </ul>
      <Safety h={h} />
      <Numbers home={h} />
      <List {...p} readOnly />
      <Plan {...p} part="all" />
      <h2>Bijlage bij de simulatie</h2>
      <p>
        De berekening hieronder volgt het gekozen scenario. Dat kan voorraden en
        omstandigheden veranderen. De check hierboven gebruikt je
        huishoudprofiel.
      </p>
    </>
  );
}
export function Prepare(p: Props & { page: string }) {
  const { page, home, update } = p;
  if (page === "herstel")
    return (
      <>
        <p className="introText">
          Het licht brandt weer. Dat zegt nog niet of je kunt bellen, betalen of
          reizen.
        </p>
        <h2>Loop rustig na wat weer werkt</h2>
        <p>
          Modem, router en andere apparaten kunnen opnieuw moeten opstarten. De
          verbinding buiten je woning kan nog verstoord zijn. Vraag bij twijfel
          de leverancier om hulp. <Cite id="telecom" />
        </p>
        <h2>Kijk naar je eten</h2>
        <p>
          Dat de koelkast nu koud is, zegt niet hoe warm het eerder was. Volg
          het advies per product. Gebruik nooit de temperatuur uit dit verhaal
          om eten te beoordelen. <Cite id="food" />
        </p>
        <h2>Deel wat je weet</h2>
        <p>
          Blijf de gemeente en de regionale omroep volgen. Vraag of de buren het
          bericht ook hebben gehoord. Vul gebruikte spullen weer aan.{" "}
          <Cite id="talk" />
        </p>
        <a className="primary" href="#voorbereiding">
          Doe de 72-uurscheck <ArrowRight />
        </a>
      </>
    );
  return (
    <>
      <div className="parts">
        {[
          ["voorbereiding", "72-uurscheck"],
          ["pakket", "Noodpakket"],
          ["plan", "Noodplan"],
          ["samen", "Samen"],
          ["rapport", "Rapport"],
        ].map(([key, title]) => (
          <a
            key={key}
            href={"#" + key}
            aria-current={page === key ? "page" : undefined}
          >
            {title}
          </a>
        ))}
      </div>
      {page === "voorbereiding" ? (
        <Quick {...p} />
      ) : (
        <>
          <div className="storyHead">
            <img
              src={
                "./foto-" +
                ({ pakket: 0, plan: 1, samen: 2 } as Record<string, number>)[
                  page
                ] +
                ".webp"
              }
              alt=""
            />
            <div>
              <h2>
                {page === "pakket"
                  ? "Begin bij je eigen kast"
                  : page === "plan"
                    ? "Als bellen niet lukt"
                    : "Even aanbellen"}
              </h2>
              <p>
                {page === "pakket"
                  ? "Maak een lijst van wat je nog mist. Houd rekening met kinderen, huisdieren en medicijnen."
                  : page === "plan"
                    ? "Spreek nu al af wat je doet als je elkaar niet kunt bereiken. Je kunt dit blad ook leeg afdrukken en samen invullen."
                    : "Vraag wie nieuws kan delen of even kan langskomen. Spreek samen af hoe je iemand bereikt die alleen woont of weinig Nederlands leest."}
              </p>
              <small>
                Alleen opgeslagen in deze browser. Noteer geen diagnoses of
                persoonlijke gegevens van buren.{" "}
                <a href="#over">Privacy en wissen</a>. Beeldreconstructie.
              </small>
            </div>
          </div>
          {page === "pakket" ? (
            <List {...p} />
          ) : (
            <>
              <Plan {...p} part={page === "plan" ? "plan" : "samen"} />
              <label className="agreement">
                <input
                  type="checkbox"
                  checked={home.plan}
                  onChange={(e) => update({ ...home, plan: e.target.checked })}
                />
                We hebben afspraken gemaakt en gedeeld
              </label>
            </>
          )}
          <Print />{" "}
          <a
            className="primary"
            href={
              page === "pakket"
                ? "#plan"
                : page === "plan"
                  ? "#samen"
                  : "#rapport"
            }
          >
            {page === "pakket"
              ? "Maak een noodplan"
              : page === "plan"
                ? "Bespreek het met je buren"
                : "Bekijk mijn rapport"}{" "}
            <ArrowRight />
          </a>
        </>
      )}
    </>
  );
}
