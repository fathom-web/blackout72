import { fmt, type State } from "./engine";
import { Cite } from "./sources";
export function SummaryLine({ s }: { s: State }) {
  const { h } = s;
  return (
    <details className="allStates">
      <summary>Alle waarden en uitleg in tekst</summary>
      <p>
        {s.people} personen · {h.house} · {h.insulation.toLowerCase()}{" "}
        geïsoleerd · {h.weather.toLowerCase()} · {h.sunHours} uur daglicht. De
        getallen zijn voorbeelden op basis van je{" "}
        <a href="#instellen">huishouden en instellingen</a>.
      </p>
      <dl>
        <div>
          <dt>Stroom</dt>
          <dd>
            {s.grid ? "Netstroom" : s.power ? "Thuisaccu" : "Geen voeding"} ·{" "}
            {fmt(s.battery)} kWh van {fmt(h.backup)} kWh bij {h.load} W. We
            tellen alleen bruikbare noodstroom mee. Zonnepanelen leveren bij
            uitval niet vanzelf stroom voor thuis. Vraag het je installateur.{" "}
            <Cite id="solar" />
          </dd>
        </div>
        <div>
          <dt>Telefoon</dt>
          <dd>
            {h.noMobile ? (
              "Geen telefoon ingesteld."
            ) : (
              <>
                {s.percent}% · {s.supply}.{" "}
                {s.charging
                  ? "De accu laadt op."
                  : s.power || s.bankLinked
                    ? "De aangesloten voeding houdt de lading op peil."
                    : "Het toestel verbruikt " + fmt(h.phoneWatts) + " W."}{" "}
                De powerbank heeft nog {fmt(s.bank)} van {fmt(h.bank)} Wh.{" "}
                {s.startBank < Infinity
                  ? "Aansluiten rond uur " + fmt(s.startBank) + ". "
                  : ""}
                {s.endBank < Infinity
                  ? "Leeg rond uur " + fmt(s.endBank) + "."
                  : ""}
              </>
            )}
          </dd>
        </div>
        <div>
          <dt>Contact</dt>
          <dd>
            {s.fixedOnline
              ? "Vast internet mogelijk."
              : s.power
                ? "Wifi zonder vast internet."
                : "Wifi uit."}{" "}
            Mobiel · {s.mobile}. Radio · {s.radio}.{" "}
            {s.radioOn
              ? "Batterijen voor nog " +
                fmt(h.radioHours - s.hour) +
                " uur in dit voorbeeld."
              : ""}{" "}
            <a href="#omgeving">Zoek je regionale zender</a>.{" "}
            <Cite id="radio" />
          </dd>
        </div>
        <div>
          <dt>Flessenwater</dt>
          <dd>
            {fmt(s.water)} van {fmt(h.water)} l · {fmt(s.daily)} l per dag.{" "}
            {s.depletion === Infinity
              ? "Geen leegmoment in dit model."
              : "Leeg rond uur " + fmt(s.depletion) + "."}{" "}
            Advies voor mensen · {s.peopleWater} liter voor drie dagen. Extra
            voor dieren naar schatting {fmt(s.demands.pet * 3)} l. Tekort aan
            het begin · {fmt(s.need[3])} l. <Cite id="kit" />
          </dd>
        </div>
        <div>
          <dt>Kraan en toilet</dt>
          <dd>
            {s.tap}. Stortbak · {fmt(s.reservoir)} l. {s.sanitation}. Een
            stroomstoring hoeft de watertoevoer niet te onderbreken.
            Gebouwpompen kunnen uitvallen. De werking van de afvoer blijft
            onzeker. Bewaar ook zeep en wc-papier. <Cite id="drink" />
          </dd>
        </div>
        <div>
          <dt>Voorraad</dt>
          <dd>
            {fmt(s.food)} van {h.food} porties. Een verpakking staat voor
            maximaal {Math.max(1, Math.ceil(h.food / 12))} porties. Leeg rond
            uur {fmt(s.foodEnd)}. Voor drie dagen nog{" "}
            {Math.max(0, 9 * s.people - h.food)} extra porties bij drie per dag.
            Koken · {h.cook}. Kies ook eten dat je koud kunt eten.{" "}
            <Cite id="reserve" />
          </dd>
        </div>
        <div>
          <dt>Koeling</dt>
          <dd>
            Koelkast circa {Math.round(s.fridge)} °C, vriezer circa{" "}
            {Math.round(s.freezer)} °C bij {h.doors} keer openen per dag. Dit
            zijn schattingen. Meet de echte temperatuur en volg het advies per
            product. <Cite id="food" />
          </dd>
        </div>
        <div>
          <dt>Warmte</dt>
          <dd>
            {h.heat} · {s.power ? "voeding beschikbaar" : "uit"}. Binnen circa{" "}
            {Math.round(s.room)} °C (bij aanvang {h.inside} °C), buiten circa{" "}
            {Math.round(s.outside)} °C. Ook een cv-ketel op gas kan stroom nodig
            hebben. Gebruik nooit een barbecue of generator binnen.{" "}
            <Cite id="carbon" />
          </dd>
        </div>
        <div>
          <dt>Betalen</dt>
          <dd>
            {s.payment} in de voorbeeldwinkel. Pinnen vraagt stroom en
            verbinding. Contant € {fmt(h.cash)} · richtbedrag € {s.cashAdvice}.
            We rekenen geen uitgaven. <Cite id="cash" />
          </dd>
        </div>
      </dl>
      <a href="#kennisbank">Berekeningen en bronnen</a>
    </details>
  );
}
