import { fmt, type State } from "./engine";
import { Cite } from "./sources";
export function Water({ s }: { s: State }) {
  const { demands: d, h } = s;
  return (
    <section>
      <h2>Flessenwater en kraanwater</h2>
      <p>
        <b>Kraan · {s.tap}</b>{" "}
        {s.drawStart === Infinity
          ? "Je gebruikt de kraan en houdt de voorraad achter de hand."
          : "In dit voorbeeld gebruik je de voorraad vanaf uur " +
            s.drawStart +
            (s.stopDraw < Infinity ? " tot uur " + s.stopDraw : "") +
            "."}{" "}
        Een stroomstoring hoeft de watertoevoer niet te onderbreken.
      </p>
      <div className="bottles" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i}>
            <span
              style={{
                height:
                  Math.min(
                    100,
                    Math.max(
                      0,
                      h.water ? 100 * ((s.water / h.water) * 10 - i) : 0,
                    ),
                  ) + "%",
              }}
            />
          </i>
        ))}
      </div>
      <p>
        Bij de start heb je {fmt(h.water / s.people)} liter per persoon, vóór
        water voor dieren. Voor mensen is het advies {s.peopleWater} liter voor
        drie dagen. Je komt daarvoor {fmt(s.peopleShort)} liter tekort. Dit zegt
        niet hoeveel je lichaam nodig heeft. <Cite id="vitens" />
      </p>
      <h3>
        {fmt(s.water)} van {fmt(h.water)} l over
      </h3>
      <p>
        Elke fles staat voor een tiende van je beginvoorraad. De dagvraag is{" "}
        {fmt(s.daily)} l, gemiddeld{" "}
        {(s.daily / 24).toLocaleString("nl-NL", { maximumFractionDigits: 3 })} l
        per uur.{" "}
        {s.depletion === Infinity
          ? s.drawStart === Infinity
            ? "Geen voorraadverbruik."
            : "De voorraad raakt in dit voorbeeld niet op."
          : "Voorraad op rond uur " + fmt(s.depletion) + "."}
      </p>
      <p>
        Advies voor mensen · 3 liter per persoon per dag voor drinken en koken.
        Dit is een voorraadadvies. Met je eigen dierenschatting kom je bij
        aanvang {fmt(s.need[3])} l tekort voor 72 uur en {fmt(s.need[7])} l voor
        zeven dagen (extrapolatie). <Cite id="drink" />
      </p>
      <table>
        <thead>
          <tr>
            <th>Vraag</th>
            <th>Liter per dag</th>
            <th>Tot uur {fmt(s.hour)}</th>
          </tr>
        </thead>
        <tbody>
          {Object.values(d).map((v, i) => (
            <tr key={i}>
              <td>
                {
                  [
                    "Drinken",
                    "Koken",
                    "Dieren",
                    "Hygiëne",
                    "Spoelen",
                    "Overig",
                  ][i]
                }
              </td>
              <td>{fmt(v)}</td>
              <td>{fmt((v * s.hour) / 24)} l</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Sanitair · {s.sanitation}</h3>
      <p>
        De stortbak bevat in dit voorbeeld {fmt(s.reservoir)} liter.{" "}
        {s.sanitation}. Een volle bak kan bij wegvallen van de aanvoer nog één
        spoeling geven als de afvoer werkt. De afvoer blijft lokaal onzeker. De
        laatste drie rijen staan los van je drinkvoorraad. Bij minder druk vult
        een stortbak mogelijk trager. Elektrische gebouwpompen kunnen stoppen.
        Werking van de riolering en afvalinzameling blijft lokaal onzeker. Volg
        hiervoor de gemeente.
      </p>
      <p>
        Bewaar ook zeep en wc-papier in je noodpakket. <Cite id="kit" />
      </p>
      <Cite id="rijk" />
    </section>
  );
}
export function Food({ s }: { s: State }) {
  return (
    <section>
      <h2>Maaltijden en koeling</h2>
      <p>
        {fmt(s.food)} van {s.h.food} houdbare porties over bij drie porties per
        persoon per dag. Dierenvoer · {fmt(s.petRemaining)} porties over. Koken
        · {s.h.cook}.{" "}
        {s.power
          ? "Controleer of je kookapparaat op de voeding kan werken."
          : "Een elektrische kookplaat of elektrische ontsteking kan uitvallen."}{" "}
        Kies ook producten die je koud kunt eten.
      </p>
      <div className="coolers">
        {[s.fridge, s.freezer].map((t, i) => (
          <div key={i}>
            <strong>
              {i ? "Vriezer" : "Koelkast"} · circa {Math.round(t)} °C
            </strong>
            <meter
              min={-40}
              max={50}
              value={t}
              aria-label={i ? "Vriezer in graden" : "Koelkast in graden"}
            />
            <small>Begonnen op {i ? s.h.frozen : s.h.cold} °C</small>
          </div>
        ))}
      </div>
      <p>
        Illustratieve schatting bij {s.h.doors} keer openen per dag. Losse
        gekoelde en ingevroren producten tellen niet mee als houdbare porties.
        Meet de echte temperatuur en volg het advies per product. Het model kan
        niet bepalen of iets veilig is.
      </p>
      <h3>Wat kun je veilig eten?</h3>
      <p>
        Houd de deuren zo veel mogelijk dicht. Meet de temperatuur. Is de
        koelkast echt warmer dan 10 °C? Gooi kwetsbare producten zoals rauw
        vlees, vis en gesneden groente weg. Volg voor de vriezer het aparte
        advies over ontdooid eten. <Cite id="food" />
      </p>
      <p>
        Een blik bonen dat je koud kunt eten is anders dan droge rijst die je
        nog moet koken. Houd ook eten klaar dat je zonder warmte kunt gebruiken.
        Gebruik nooit een barbecue of campingbrander binnen.{" "}
        <Cite id="reserve" />
      </p>
      <p>
        <p>
          Bewaar ook zeep en wc-papier in je noodpakket. <Cite id="kit" />
        </p>
        <Cite id="rijk" />
      </p>
    </section>
  );
}
