import { fmt, type State } from "./engine";
import { Cite, type sources } from "./sources";
type Note = [string, string, string, keyof typeof sources];
const notes: Record<string, Note> = {
  night: [
    "De eerste nacht",
    "De lampen werken alleen met een geschikte stroombron.",
    "Leg een zaklamp op een vaste plek.",
    "kit",
  ],
  day2: [
    "De tweede dag",
    "Hoeveel eten overblijft hangt af van je voorraad en gebruik.",
    "Kies ook eten dat je koud kunt eten.",
    "reserve",
  ],
  day3: [
    "De derde dag",
    "Een eigen voorraad kan opraken. Buren kunnen elkaar helpen.",
    "Spreek af wie bij wie aanbelt.",
    "talk",
  ],
  plug: [
    "De powerbank neemt het over",
    "Het aansluitmoment hangt af van de instelling en je beginlading.",
    "Laad de powerbank vooraf op.",
    "kit",
  ],
  lowPhone: [
    "Weinig telefoonlading",
    "Het verbruik kan hoger of lager zijn dan in het model.",
    "Spreek een plek en tijd af.",
    "plan",
  ],
  lowWater: [
    "Nog een vijfde van de flessen over",
    "De kraan kan nog werken. De voorraad hangt af van je gekozen gebruik.",
    "Controleer je drinkvoorraad.",
    "drink",
  ],
  drip: [
    "Een druppelende kraan",
    "De waterdruk verschilt per woning en gebouw.",
    "Volg je drinkwaterbedrijf.",
    "drink",
  ],
  cistern: [
    "Stortbak leeg",
    "We rekenen met één volle stortbak bij het wegvallen van water. De afvoer is apart.",
    "Leg spullen voor hygiëne klaar.",
    "kit",
  ],
  tapBack: [
    "Water uit de kraan",
    "Het hersteluur is een keuze. Waterkwaliteit is niet gemodelleerd.",
    "Volg het advies van je leverancier.",
    "drink",
  ],
  signalBack: [
    "Mobiel bereik hersteld",
    "Het hersteluur is een keuze. Een lege telefoon werkt nog steeds niet.",
    "Houd een alternatief achter de hand.",
    "telecom",
  ],
  radio: [
    "Luistertijd op",
    "Je kiest hoeveel uur aan batterijen er is. Werkelijk verbruik verschilt.",
    "Regel reservebatterijen of luister samen.",
    "radio",
  ],
  out: [
    "De wijk verliest netstroom",
    "Apparaten halen hun energie uit het net. Alleen geschikte noodvoeding kan ze overnemen.",
    "Controleer de zaklamp en batterijen.",
    "power",
  ],
  dark: [
    "Apparaten zonder voeding",
    "Zonder reserve stopt de router en kan de koelkast opwarmen. De belasting bepaalt de accuduur.",
    "Zorg voor houdbaar eten en een radio.",
    "power",
  ],
  low: [
    "Minder druk",
    "Drukverhoging kan elektriciteit vragen. Een lager gelegen woning kan wel water houden.",
    "Houd drinkwater apart van spoelwater.",
    "drink",
  ],
  tap: [
    "Geen water uit de kraan",
    "Aanvoer en gebouwpompen kunnen lokaal verschillen. Een onderbreking is hier handmatig gekozen.",
    "Volg je drinkwaterbedrijf en controleer je flessen.",
    "drink",
  ],
  busy: [
    "Meer druk op mobiel",
    "Bij verlies van wifi kan meer verkeer via mobiel lopen. Het beschikbare netwerk verschilt per plaats.",
    "Maak vooraf contactafspraken.",
    "telecom",
  ],
  signal: [
    "Mobiel valt weg",
    "Zonder bereik zijn ook bellen, sms en digitale informatie onzeker. Lokale noodvoeding kan verschil maken.",
    "Noteer de regionale radiozender.",
    "radio",
  ],
  bank: [
    "Powerbank leeg",
    "Je telefoon moet nu op eigen lading verder. Verbruik hangt af van je scherm en gebruik.",
    "Laad vooraf een powerbank op.",
    "kit",
  ],
  phone: [
    "Telefoon leeg",
    "Zonder laadbron ontbreken ook op een werkend netwerk berichten op dit toestel.",
    "Schrijf belangrijke nummers op papier.",
    "telecom",
  ],
  empty: [
    "Drinkvoorraad op",
    "Bij meer bewoners raakt de voorraad sneller op. De kraan kan nog werken.",
    "Plan drie liter per persoon per dag, plus water voor dieren.",
    "drink",
  ],
  hungry: [
    "Houdbaar eten op",
    "De vraag hangt af van je gezin. Winkelbevoorrading en pinnen zijn onzeker.",
    "Leg houdbare producten klaar.",
    "kit",
  ],
  pet: [
    "Dierenvoer op",
    "Werkelijk verbruik hangt af van soort en dieet. De winkel kan gesloten zijn.",
    "Controleer voer en drinkwater voor ieder dier.",
    "kit",
  ],
  clinic: [
    "Noodstroom zorgpost",
    "Noodvoeding kan delen van een gebouw tijdelijk ondersteunen. Zorgverlening hangt ook af van personeel en vervoer.",
    "Bespreek stroomafhankelijke zorg vooraf. Zoek bij acute nood direct hulp via 112.",
    "power",
  ],
  grid: [
    "Herstel in deze variant",
    "Apparatuur krijgt weer voeding. Communicatie kan langer verstoord zijn.",
    "Meet de temperatuur voordat je eten beoordeelt.",
    "food",
  ],
  period: [
    "Na drie dagen",
    "De duur van een storing blijft onbekend. De gekozen horizon bepaalt alleen hoe ver we rekenen.",
    "Bekijk de komende vier dagen en bespreek welke hulp nodig kan zijn.",
    "kit",
  ],
};
export function Events({
  s,
  jump,
}: {
  s: State;
  jump: (hour: number) => void;
}) {
  return (
    <section>
      <h2>Wat verandert er?</h2>
      {[...s.events].reverse().map((e, i) => {
        const [title, why, advice, ref] = notes[e.key];
        return (
          <details key={e.key} open={i === 0}>
            <summary>
              Uur {fmt(e.at)} · {title}
            </summary>
            <p>
              <b>
                {[
                  "cistern",
                  "lowPhone",
                  "lowWater",
                  "plug",
                  "phone",
                  "bank",
                  "hungry",
                  "empty",
                  "pet",
                ].includes(e.key)
                  ? "Schatting"
                  : "Scenario"}
              </b>{" "}
              · {e.text}
            </p>
            <p>{why}</p>
            <p>
              <strong>Voorbereiding</strong> · {advice}
            </p>
            <Cite id={ref} />
            <p>
              <Cite id="rijk" />
            </p>
            <button onClick={() => jump(Math.ceil(e.at))}>
              Bekijk dit moment
            </button>{" "}
            <a href="#kennisbank">Berekening en onzekerheid</a>
          </details>
        );
      })}
    </section>
  );
}
