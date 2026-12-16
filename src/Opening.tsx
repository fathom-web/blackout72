import { useState } from "react";
import { Play, ArrowUpRight, Power } from "lucide-react";
import { Cite } from "./sources";

const steps = [
  [
    "pakket",
    "Stel je noodpakket samen",
    "Bekijk wat je al hebt en maak je boodschappenlijst.",
  ],
  [
    "plan",
    "Maak een noodplan",
    "Waar spreken jullie af als niemand kan bellen?",
  ],
  ["samen", "Praat erover", "Maak met buren afspraken die voor jullie werken."],
];
export function Opening({ start }: { start: () => void }) {
  const [lit, setLit] = useState(true);
  return (
    <>
      <section className="opening">
        <div className="lead">
          <div className="eyebrow">Langdurige stroomuitval</div>
          <h1>
            72 uur zonder stroom: wat betekent dat voor jou?
          </h1>
          <p>
            Wat verandert er als thuis de stroom uitvalt? Bekijk de gevolgen in
            een animatie van drie dagen. Ontdek hoe je jezelf en anderen kunt
            voorbereiden.
          </p>
          <div className="entry">
            <a className="primary" href="#simulatie" onClick={start}>
              <Play size={21} fill="currentColor" aria-hidden /> Start de
              animatie
            </a>
            <a className="under" href="#stap-voor-stap">
              Lees het stap voor stap
            </a>
            <a className="under" href="#voorbereiding">
              Controleer jouw voorbereiding
            </a>
          </div>
          <small>
            Onafhankelijke voorlichting op basis van{" "}
            <a href="#kennisbank">officiële adviezen</a>.
          </small>
        </div>
        <figure className="cover">
          <img alt="" src="./donker.webp" />
          <img
            alt="Een moeder en haar kind kijken uit op de rijtjeshuizen aan de overkant. Beeldreconstructie."
            src="./raam.webp"
            fetchPriority="high"
            style={{ opacity: lit ? 1 : 0 }}
          />
          <button
            role="switch"
            aria-label="Stroom in de straat"
            aria-checked={lit}
            onClick={() => setLit(!lit)}
          >
            <Power size={17} />{" "}
            {lit ? "Doe het licht uit" : "Doe het licht aan"}
          </button>
          <figcaption>Beeldreconstructie</figcaption>
        </figure>
      </section>
      <section className="wrap steps" aria-labelledby="prepare-heading">
        <div className="chapter">
          <h2 id="prepare-heading">Zo bereid je je voor</h2>
          <a href="https://www.denkvooruit.nl/">
            De drie stappen van Denk vooruit <ArrowUpRight size={17} />
          </a>
        </div>
        <div className="stories">
          {steps.map(([path, title, intro], i) => (
            <a key={path} href={"#" + path}>
              <img alt="" src={"./foto-" + i + ".webp"} />
              <div>
                <h3>{title}</h3>
                <ArrowUpRight />
              </div>
              <p>{intro}</p>
            </a>
          ))}
        </div>
        <p>
          <Cite id="rijk" />
        </p>
      </section>
      <section className="why">
        <div className="wrap">
          <h2>Waarom 72 uur?</h2>
          <p>
            Drie dagen is de periode waarvoor de overheid adviseert je voor te
            bereiden. Een storing kan korter of langer duren. In ons verhaal
            kies je zelf het tijdstip, je voorraden en wat er in de buurt
            gebeurt. <Cite id="kit" />
          </p>
          <a className="why-source" href="https://www.denkvooruit.nl/">Meer informatie op Denk vooruit <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>
      </section>
    </>
  );
}
