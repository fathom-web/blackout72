import { useState } from "react";
import { ArrowRight, ArrowUpRight, Power } from "lucide-react";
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
          <div className="eyebrow">Een interactief verhaal</div>
          <h1>
            Het licht gaat uit.
            <br />
            <em>En dan?</em>
          </h1>
          <p>
            Geen stroom. Geen wifi. Misschien geen verwarming of water uit de
            kraan. Ontdek wat 72 uur zonder stroom voor jou betekent en hoe je
            je voorbereidt.
          </p>
          <div className="entry">
            <a className="primary" href="#simulatie" onClick={start}>
              Ervaar de eerste 72 uur <ArrowRight size={21} />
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
      <section className="wrap steps">
        <div className="chapter">
          <h2>Zo bereid je je voor</h2>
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
        </div>
      </section>
    </>
  );
}
