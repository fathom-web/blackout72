import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Printer, Plus, Minus } from "lucide-react";
import { defaults, simulate, type Home } from "./engine";
import { Cite, type sources } from "./sources";
import { Patterns, Scenery, type Frame } from "./illustration/Backdrop";
import {
  PhoneAndBank,
  Receiver,
  Market,
  Heating,
} from "./illustration/Devices";
import { WaterScene } from "./illustration/Water";
import "./guide.css";

// One fictional home throughout. These choices never overwrite the visitor's profile.
const example: Home = {
  ...defaults,
  adults: 1,
  water: 9,
  food: 9,
  bank: 0,
  radio: true,
  torch: true,
  cells: true,
  draw: false,
  outdoor: 5,
};
function CareBag() {
  return (
    <g
      transform="translate(20 -175)"
      stroke="#192e36"
      strokeWidth="4"
      strokeLinejoin="round"
    >
      <path
        d="M56 39V13Q56 0 69 0H107Q120 0 120 13V39"
        strokeWidth="12"
        fill="none"
      />
      <rect x="4" y="33" width="172" height="135" rx="18" fill="#435959" />
      <rect x="0" y="28" width="171" height="133" rx="17" fill="#378576" />
      <path d="M8 62H164" stroke="#226258" />
      <path
        d="M73 62H99V85H122V111H99V134H73V111H50V85H73Z"
        fill="#fff3cd"
        stroke="none"
      />
      <rect x="26" y="20" width="27" height="25" rx="4" fill="#f3bc61" />
      <rect x="118" y="20" width="27" height="25" rx="4" fill="#f3bc61" />
    </g>
  );
}
const chapters = [
  {
    at: 0,
    title: "Drie dagen zonder stroom",
    story:
      "Ria woont alleen. Wat gebeurt er bij haar thuis als de stroom uitvalt?",
    tip: "Bekijk het voorbeeld in je eigen tempo. Je hoeft niets in te vullen.",
    source: "power",
    art: [Receiver, Heating],
    alt: "Het licht brandt in de straat en in huis.",
  },
  {
    at: 0,
    title: "Het licht gaat uit",
    story:
      "Het is avond. De lampen in huis en op straat gaan uit. Ria weet waar haar zaklamp ligt.",
    tip: "Leg een zaklamp en extra batterijen op een plek die je ook in het donker vindt.",
    source: "kit",
    art: [Receiver, Heating],
    alt: "De lampen zijn uit. De zaklamp geeft nog licht.",
  },
  {
    at: 3,
    title: "Hoe houd je contact?",
    story:
      "De wifi werkt niet meer. Bellen kan ook moeilijk worden. Ria luistert naar de radio op batterijen.",
    tip: "Spreek met iemand in de buurt af wie er bij je langskomt als bellen niet lukt.",
    source: "talk",
    art: [PhoneAndBank, Receiver],
    alt: "Ria’s telefoon heeft nog stroom. De radio werkt op batterijen.",
  },
  {
    at: 12,
    title: "Water in huis",
    story:
      "De volgende ochtend komt er bij Ria nog water uit de kraan. Toch heeft ze flessen water in huis, voor als de kraan stopt.",
    tip: "Zet per persoon 3 liter water per dag klaar. Voor drie dagen is dat 9 liter per persoon.",
    source: "kit",
    art: [WaterScene],
    alt: "De kraan loopt. De flessen met water zijn nog vol.",
  },
  {
    at: 24,
    title: "Eten zonder koken",
    story:
      "De stroom is al een dag weg. Ria’s kookplaat doet het niet. Ze pakt eten uit de kast dat ze koud kan eten.",
    tip: "Kijk wat je al hebt. Kies eten dat lang goed blijft en dat je zonder koelkast of fornuis kunt gebruiken.",
    source: "reserve",
    art: [Market],
    alt: "Een voorraadkast met potten en blikken boven een uitgeschakelde kookplaat.",
  },
  {
    at: 40,
    title: "Het wordt kouder",
    story:
      "Ook de verwarming van Ria heeft stroom nodig. Op de tweede dag trekt ze een extra trui aan.",
    tip: "Leg een warme deken klaar. Gebruik nooit een barbecue of een generator op brandstof in huis.",
    source: "redcross",
    art: [Heating],
    alt: "De verwarming is uit. De thermometer laat zien dat het in huis afkoelt.",
  },
  {
    at: 48,
    title: "Zorg bij stroomuitval",
    story:
      "Ria’s buurman gebruikt een medisch apparaat dat stroom nodig heeft. Hij heeft vooraf met de leverancier een plan gemaakt.",
    tip: "Gebruik je ook zo’n apparaat? Bespreek nu al met de leverancier wat je bij stroomuitval moet doen.",
    source: "help",
    art: [CareBag],
    alt: "Een tas met medische spullen.",
  },
  {
    at: 72,
    title: "Wie kan je helpen?",
    story:
      "Na drie dagen is er bij Ria nog geen stroom. De buurvrouw komt langs, zoals ze samen hebben afgesproken.",
    tip: "Spreek vandaag met een buur, vriend of familielid af hoe jullie elkaar helpen. Schrijf de afspraak op papier.",
    source: "plan",
    art: [Receiver],
    alt: "De radio en de afspraken van Ria liggen klaar.",
  },
] satisfies {
  at: number;
  title: string;
  story: string;
  tip: string;
  source: keyof typeof sources;
  art: ((frame: Frame) => React.ReactNode)[];
  alt: string;
}[];

function Picture({ step }: { step: number }) {
  const { at, art, alt } = chapters[step];
  const s = simulate(example, "Regionale uitval", at, step === 0);
  const frame = { s, brightness: Number(s.power), phase: 0.5 };
  return (
    <svg
      className="storyPicture"
      viewBox="0 0 640 355"
      role="img"
      aria-label={alt}
    >
      <Patterns />
      <Scenery {...frame} width={640} />
      <path d="M0 282H640V355H0Z" fill="#dbb27f" />
      <path d="M0 282H640V355H0Z" fill="url(#hatch)" opacity=".24" />
      <path d="M0 339H640V355H0Z" fill="#a66946" />
      <path d="M0 338H640" stroke="#f3ce96" strokeWidth="4" />
      {art.map((Item, i) => (
        <g
          key={i}
          transform={`translate(${art.length === 2 ? 50 + i * 255 : step === 7 ? 66 : 175} 320) scale(${art.length === 2 ? 1.1 : 1.28})`}
        >
          <ellipse
            cx="113"
            cy="-6"
            rx="103"
            ry="15"
            fill="#432718"
            opacity=".34"
          />
          <Item {...frame} />
        </g>
      ))}
      {step === 7 && (
        <g
          transform="translate(390 150)rotate(6)"
          stroke="#203237"
          strokeWidth="4"
        >
          <rect width="146" height="164" rx="8" fill="#af5635" />
          <rect width="133" height="157" x="9" rx="5" fill="#fff3cd" />
          <path
            d="M-5 19h24M-5 44h24M-5 69h24M-5 94h24M-5 119h24M-5 144h24"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path d="M36 47h78M36 74h65M36 101h79M36 128h61" stroke="#82968d" />
          <path d="M141 131L164 30L180 34L157 135L145 151Z" fill="#dfa644" />
        </g>
      )}
    </svg>
  );
}

function PaperList({ people }: { people: number }) {
  const litres = simulate(
    { ...example, adults: people },
    "Regionale uitval",
    0,
  ).peopleWater;
  return (
    <section className="paperList">
      <h2>Mijn lijst voor drie dagen</h2>
      <p aria-live="polite">
        Voor {people === 1 ? "1 persoon" : people + " personen"} is het advies{" "}
        <strong>{litres} liter water</strong> voor drinken en koken. Denk apart
        aan water en voer voor huisdieren.
      </p>
      <ul>
        <li>Zaklamp en extra batterijen</li>
        <li>Radio op batterijen en de naam van de regionale zender</li>
        <li>Eten dat ik zonder koken of koelkast kan gebruiken</li>
        <li>Warme kleding en dekens</li>
        <li>Medicijnen en spullen die ik dagelijks nodig heb</li>
      </ul>
      <p>
        Gebruik je een medisch apparaat op stroom? Maak vooraf afspraken met de
        leverancier. Vraag je apotheek wat je moet doen als medicijnen koel
        moeten blijven.
      </p>
      <h3>Mijn afspraken</h3>
      {[
        "Wie komt er langs als bellen niet lukt?",
        "Naam en telefoonnummer van mijn contactpersoon",
        "Waar spreken we af?",
        "Waar liggen mijn zaklamp en radio?",
      ].map((q) => (
        <p className="writeHere" key={q}>
          {q}
        </p>
      ))}
      <p>
        Dit is een begin. Bekijk ook het volledige noodpakket van de
        Rijksoverheid. Volg bij een storing de aanwijzingen van de overheid en
        hulpdiensten.
      </p>
      <p>
        BLACKOUT 72 · Onafhankelijke voorlichting · Bronnen op denkvooruit.nl en
        rijksoverheid.nl
      </p>
    </section>
  );
}

export default function Guide({
  step,
  people,
  paper,
}: {
  step: number;
  people: number;
  paper: boolean;
}) {
  return paper ? (
    <Paper people={people} />
  ) : (
    <Story step={step} people={people} />
  );
}

function Story({ step, people }: { step: number; people: number }) {
  const chapter = chapters[step];
  const last = step === chapters.length - 1;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [step]);
  return (
    <div className="walk">
      <article className="walkPage">
        <div className="walkTitle">
          <p className="walkStep" id="step">
            {step
              ? `Stap ${step} van ${chapters.length - 1} · Voorbeeld`
              : "Stap voor stap"}
          </p>
          <h1 ref={heading} tabIndex={-1} aria-describedby="step">
            {chapter.title}
          </h1>
        </div>
        <Picture step={step} />
        <div className="walkBody">
          <p>{chapter.story}</p>
          <p className="walkTip">
            {step > 0 && <strong>Wat kun je doen?</strong>} {chapter.tip}
          </p>
        </div>
        <div className="walkActions">
          {step > 0 && (
            <a
              href={step === 1 ? "#stap-voor-stap" : "#simulatie/" + (step - 1)}
            >
              <ArrowLeft aria-hidden />
              Terug
            </a>
          )}
          {last ? (
            <a className="primary" href="#op-papier">
              Mijn lijst <ArrowRight aria-hidden />
            </a>
          ) : (
            <a className="primary" href={"#simulatie/" + (step + 1)}>
              {step ? "Volgende" : "Begin het verhaal"}
              <ArrowRight aria-hidden />
            </a>
          )}
        </div>
      </article>
      <div className="walkLinks">
        <a href="#op-papier">
          <Printer aria-hidden />
          Lijst om af te drukken
        </a>
        <a href="#simulatie">Bekijk de animatie</a>
        {step > 0 && <a href="#stap-voor-stap">Opnieuw beginnen</a>}
      </div>
      <div className="walkSource">
        Meer uitleg bij <Cite id={chapter.source} />
        {step === 5 && (
          <>
            {" "}
            en <Cite id="carbon" />
          </>
        )}
        {step === 2 && (
          <>
            {" "}
            en <Cite id="radio" />
          </>
        )}
      </div>
      <PaperList people={people} />
    </div>
  );
}

function Paper({ people }: { people: number }) {
  const [count, setCount] = useState(people);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="paperGuide">
      <a className="paperFilm" href="#simulatie">
        Bekijk de animatie
      </a>
      <h1 ref={heading} tabIndex={-1}>
        Wat kan ik vandaag regelen?
      </h1>
      <p>
        Druk de lijst af of schrijf je afspraken op een vel papier. Je kunt dit
        ook samen doen.
      </p>
      <div className="paperCount" role="group" aria-labelledby="persons">
        <strong id="persons">Voor hoeveel mensen is de lijst?</strong>
        <div>
          <button
            aria-label="Eén persoon minder"
            disabled={count <= 1}
            onClick={() => setCount(count - 1)}
          >
            <Minus aria-hidden />
          </button>
          <output>
            {count} {count === 1 ? "persoon" : "personen"}
          </output>
          <button
            aria-label="Eén persoon meer"
            onClick={() => setCount(count + 1)}
          >
            <Plus aria-hidden />
          </button>
        </div>
      </div>
      <button className="primary" onClick={() => window.print()}>
        <Printer aria-hidden />
        Druk de lijst af
      </button>
      <PaperList people={count} />
      <p>
        <Cite id="kit" />
      </p>
      <p>
        <Cite id="rijk" />
      </p>
      <p>
        <Cite id="help" />
      </p>
      <a href="#voorbereiding" className="primary">
        Doe de 72-uurscheck <ArrowRight aria-hidden />
      </a>
      <p>
        <a href="#stap-voor-stap">Terug naar het verhaal</a>
      </p>
    </div>
  );
}
