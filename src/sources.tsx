const denk = "https://www.denkvooruit.nl/";
const warn = "bereid-je-voor/zo-krijg-je-een-waarschuwing/";
const source = (
  title: string,
  path: string,
  topic: string,
  org = "Denk vooruit",
) => ({
  title,
  url: path.startsWith("https") ? path : denk + path,
  topic,
  org,
  checked: "2026-12-13",
  area: "Nederland",
  published:
    (
      {
        "bereid-je-voor/stel-je-noodpakket-samen": "2025-08-26",
        "risicos/risicos-in-nederland/geen-stroom": "2024-10-09",
        [warn + "radio"]: "2025-08-26",
        [warn + "jouw-veiligheidsregio"]: "2025-08-26",
        "veelgestelde-vragen/noodsteunpunten": "2025-11-17",
        "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/veiligheidsregios-en-crisisbeheersing/wat-zit-er-in-een-noodpakket":
          "2011-02-15",
      } as Record<string, string>
    )[path] ?? null,
});
export const sources = {
  traffic: {
    ...source(
      "Een grote stroomstoring en ineens staat alles stil…",
      "https://www.brandweer.nl/nieuws/een-grote-stroomstoring-en-ineens-staat-alles-stil/",
      "Voorbeelden van meldingen rond liften en verkeerslichten.",
      "Brandweer Nederland",
    ),
    published: "2026-04-15",
    area: "IJsselland",
  },
  solar: {
    ...source(
      "Je huis met zonnepanelen als energiecentrale, maar dan veilig",
      "https://www.brandweer.nl/nieuws/je-huis-met-zonnepanelen-als-energiecentrale-maar-dan-veilig/",
      "Installatie en onderhoud. Werking bij stroomuitval is een modelkeuze, vraag het je installateur.",
      "Brandweer Nederland",
    ),
    published: "2023-05-24",
  },
  plan: source(
    "Maak een noodplan",
    "bereid-je-voor/noodplan",
    "Ontmoeten, ophalen en hulp regelen als bellen niet lukt.",
  ),
  talk: source(
    "Praat erover",
    "bereid-je-voor/praat-erover",
    "Afspraken met mensen in je buurt.",
  ),
  help: source(
    "Ik heb hulp nodig",
    "veelgestelde-vragen/ik-heb-hulp-nodig",
    "Hulpmiddelen, medicijnen en een klein budget.",
  ),
  heat: source(
    "Hitte",
    "risicos/risicos-in-nederland/hitte",
    "Hitte en mensen die extra hulp nodig hebben.",
  ),
  cash: source(
    "Contant geld in jouw noodpakket",
    "https://www.dnb.nl/betalen/contant-geld-in-jouw-noodpakket/",
    "Richtbedragen voor noodzakelijke uitgaven in de eerste drie dagen. Je uitgaven kunnen anders zijn.",
    "De Nederlandsche Bank",
  ),
  carbon: source(
    "Koolmonoxide",
    "https://www.brandweer.nl/onderwerpen/koolmonoxide/",
    "Gevaar van verbranding en het belang van ventileren.",
    "Brandweer Nederland",
  ),
  redcross: source(
    "Wat te doen bij stroomuitval?",
    "https://www.rodekruis.nl/wat-doen-wij/hulp-in-nederland/goed-voorbereid/wat-te-doen-bij-stroomuitval/",
    "Warm blijven, brand voorkomen en buren helpen.",
    "Rode Kruis",
  ),
  reserve: source(
    "Eten en drinken voor een noodsituatie",
    "https://www.voedingscentrum.nl/nl/service/vraag-en-antwoord/boodschappen-doen/moet-ik-een-noodpakket-met-eten-en-drinken-in-huis-hebben.aspx",
    "Voorraad die zonder koeling en verwarming bruikbaar is.",
    "Voedingscentrum",
  ),
  vitens: {
    ...source(
      "Drinkwater in uw noodpakket",
      "https://www.vitens.nl/over-water/drinkwater-in-uw-noodpakket",
      "Voorbeeldverdeling van water voor drinken en koken.",
      "Vitens",
    ),
    area: "Voorlichting van Vitens, geen lokale leveringsgarantie",
  },
  operator: {
    ...source(
      "Langdurige stroomuitval",
      "https://www.liander.nl/storingen-en-onderhoud/langdurige-stroomuitval",
      "Algemene uitleg van een netbeheerder. Geen informatie over de duur op jouw adres.",
      "Liander",
    ),
    area: "Verzorgingsgebied Liander",
  },
  resilience: source(
    "Weerbaarheid",
    "https://www.nctv.nl/onderwerpen/weerbaarheid",
    "Achtergrond over maatschappelijke weerbaarheid.",
    "NCTV",
  ),
  drink: {
    ...source(
      "Drinkwater",
      "risicos/risicos-in-nederland/drinkwater",
      "Nooddrinkwater voor drinken en bereiden van eten",
    ),
    published: "2024-10-09",
  },
  telecom: {
    ...source(
      "Uitval telecommunicatie",
      "risicos/risicos-in-nederland/uitval-telecommunicatie",
      "Bereikbaarheid en alternatieven",
    ),
    published: "2024-10-09",
  },
  payment: {
    ...source(
      "Elektronisch betalen",
      "risicos/risicos-in-nederland/elektronisch-betalen",
      "Alternatieve betaalmiddelen",
    ),
    published: "2023-05-12",
  },
  rijk: source(
    "Wat zit er in een noodpakket?",
    "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/veiligheidsregios-en-crisisbeheersing/wat-zit-er-in-een-noodpakket",
    "Voor de eerste 72 uur adviseert de Rijksoverheid € 70 per volwassene en € 30 per kind. Bouw de voorraad rustig op met verschillende biljetten en munten.",
    "Rijksoverheid",
  ),
  kit: source(
    "Stel je noodpakket samen",
    "bereid-je-voor/stel-je-noodpakket-samen",
    "3 liter per persoon per dag, houdbaar eten, zaklamp, contant geld en radio",
  ),
  power: source(
    "Geen stroom",
    "risicos/risicos-in-nederland/geen-stroom",
    "Mogelijke uitval van verwarming, telefonie en waterdruk",
  ),
  food: source(
    "Wat moet ik doen met mijn eten bij een stroomstoring?",
    "https://www.voedingscentrum.nl/nl/service/vraag-en-antwoord/veilig-eten/wat-moet-ik-doen-met-mijn-eten-in-de-koelkast-of-vriezer-bij-een-stroomstoring.aspx",
    "Meet de echte temperatuur en volg het advies per product.",
    "Voedingscentrum",
  ),
  radio: source("Radio", warn + "radio", "Regionale zenders en frequenties"),
  region: source(
    "Jouw veiligheidsregio",
    warn + "jouw-veiligheidsregio",
    "Regionale crisisinformatie",
  ),
  aid: source(
    "Noodsteunpunten",
    "veelgestelde-vragen/noodsteunpunten",
    "Controleer de informatie van je gemeente",
  ),
  area: source(
    "Postcodegebieden 2024",
    "https://api.pdok.nl/cbs/postcode4/ogc/v1/collections",
    "Omgevingsadressendichtheid en woningvoorraad, selectie uit de PC4-cijfers · CC BY 4.0",
    "CBS via PDOK",
  ),
  geo: source(
    "Gebiedsindelingen",
    "https://api.pdok.nl/cbs/gebiedsindelingen/ogc/v1/collections",
    "Grenzen en gemeentepunten, 2025",
    "CBS via PDOK",
  ),
  pc: source(
    "Locatieserver",
    "https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?q=1012JS&fq=type:postcode",
    "BAG-postcodes, voorbeeldantwoord",
    "PDOK",
  ),
};
export function Cite({ id }: { id: keyof typeof sources }) {
  const s = sources[id];
  return (
    <a href={s.url} target="_blank" rel="noreferrer">
      {id === "rijk"
        ? "Bekijk het officiële noodpakket van de Rijksoverheid"
        : s.org + " · " + s.title}
    </a>
  );
}
export function Knowledge() {
  return (
    <>
      <h2>Waar komt de informatie vandaan?</h2>
      <p>
        <strong>Officieel advies</strong> herken je aan de bron bij het advies.
        Gemeentegrenzen en gepubliceerde oefeningen zijn{" "}
        <strong>openbare gegevens</strong>. Openstelling is onbekend tenzij de
        overheid die bevestigt.
      </p>
      <p>
        Een <strong>scenario</strong> is een gekozen voorbeeld. Een{" "}
        <strong>schatting</strong> rekent met die keuzes. Hoe lang een echte
        storing duurt blijft <strong>onbekend</strong>. De mensen, straat en
        woning zijn met AI gemaakte <strong>beeldreconstructies</strong> van een
        fictieve buurt.
      </p>
      <h2>Zo werkt het model</h2>
      <p>
        De uitval begint op uur nul. Bij normaal afspelen duurt een dag 30
        seconden. De klok kan ook delen van een uur tonen. Elke stap verwerkt
        alle gebeurtenissen tot dat tijdstip opnieuw. Terugspoelen geeft dus
        dezelfde uitkomst. Een scenario overschrijft alleen de genoemde
        instellingen. Tijden voor drukverlies, herstel en netwerkdruk zijn
        voorbeelden zonder kansschatting of voorspellende waarde.
      </p>
      <h3>Water en eten</h3>
      <p>
        Het voorraadadvies van <Cite id="kit" /> is 3 liter per persoon per dag.
        Dit is geen fysiologisch minimum. We gebruiken dit als rekenwaarde voor
        drinken en koken, plus je eigen schatting per dier. We verdelen het
        gebruik en drie porties per persoon gelijkmatig over de dag. Zeven dagen
        is een extrapolatie. De standaardverdeling is twee liter voor drinken en
        één voor koken. <Cite id="vitens" />. Bij gebruik van de kraan blijft de
        reserve intact tot de ingestelde onderbreking. Minder druk betekent nog
        geen onderbreking. Spoelen (vijf keer zes liter), hygiëne (drie liter)
        en overig (één liter) zijn aparte rekenvoorbeelden per persoon per dag.
        Bij normale aanvoer tonen we vijf spoelingen per persoon per dag. Bij
        uitval van de toevoer nemen we een volle stortbak aan. Die kan nog één
        keer spoelen als de afvoer werkt. Als je eerst de kraan gebruikt, stopt
        het gebruik van flessen bij het gekozen waterherstel. Je kunt het
        rekenverbruik aanpassen. Het voorraadadvies blijft gelijk. Voor elk dier
        rekenen we twee porties per dag. Geen aankopen of bijvullen.
      </p>
      <h3>Energie en verbinding</h3>
      <p>
        Alleen bruikbare noodstroom telt. Deel wattuur door het constante
        vermogen in watt. Zonnepanelen tellen niet mee omdat eilandbedrijf niet
        is bevestigd. Bij uitval van de huisvoeding verbruikt de telefoon
        standaard 0,5 W uit zijn eigen accu van 15 Wh. Bij 20% sluit je in dit
        voorbeeld de powerbank aan. Je kunt ook direct aansluiten. De powerbank
        levert het verbruik en laadt met 2 W extra tot de telefoon vol is.
        Daarna houdt hij de accu vol tot de reserve op is. We rekenen met
        bruikbare energie. De thuisaccu neemt het verbruik over zolang hij de
        woning voedt. Bij netherstel laadt de telefoon weer met 2 W. Dit zijn
        rekenvoorbeelden. Een werkende router garandeert geen internet. 4G, 5G
        en bellen hangen af van plaatselijke omstandigheden. Herstel van water
        en mobiel bereik kun je apart kiezen na de bijbehorende verstoring. De
        voorbeeldwinkel heeft voor pinnen stroom en mobiel bereik nodig. De
        radio gebruikt de ingestelde luistertijd vanaf uur nul. Ontvangst blijft
        onzeker.
      </p>
      <h3>Temperatuur</h3>
      <p>
        De dag is symmetrisch rond 12 uur. Buiten volgen we een cosinus rond het
        ingestelde gemiddelde met het maximum om 15 uur. De zon volgt een halve
        sinus tussen opkomst en ondergang. De zonnewinst telt bij helder weer
        volledig mee, bij bewolking voor 45% en bij regen voor 20%. Dit zijn
        voorbeelden zonder weergegevens.
      </p>
      <p>
        Per tijdstap van maximaal een uur berekenen we doel + (begin − doel) ×
        exp(−stap/τ). Het doel is buiten plus zonnewinst en 0,3 °C per bewoner
        (maximaal 3). τ is 24, 48 of 96 uur bij matige, gemiddelde of goede
        isolatie. Factor 1,3 voor een appartement, 1 voor een rijtjeshuis, 0,9
        voor een twee-onder-een-kap en 0,75 voor vrijstaand. De band varieert τ
        met 40% in beide richtingen. Dit is geen statistisch interval. Met
        voeding warmt een koudere ruimte weer op naar de starttemperatuur met τ
        van twee uur. Geen actieve woningkoeling.
      </p>
      <p>
        De koelkast en vriezer volgen de gemiddelde kamertemperatuur van de stap
        met τ van 12 en 30 uur gedeeld door (1 + dagelijkse openingen / 12).
        Goede apparaatisolatie verlaagt het warmteverlies met 30%. Bij voeding
        keren ze terug naar de startwaarde met τ van drie en zes uur. Gebruik
        deze schattingen nooit om te beslissen wat je kunt eten.
      </p>
      <h3>Wat weten we wel en niet?</h3>
      <p>
        De wijk is fictief. Gebeurtenissen en verbindingen zijn voorbeelden van
        invloed, zonder uitspraak over echte installaties. Aanbevelingen komen
        uit de gelinkte bronnen. Een geschatte uitkomst volgt uit je invoer. Wat
        buiten het model gebeurt blijft onbekend. De kaart en gebiedscijfers
        beïnvloeden geen enkele uitvaltijd.
      </p>
      <p>
        Alle rekenwaarden zonder bron zijn educatieve aannames. Gebruik voor
        voedselveiligheid een thermometer en het advies van het Voedingscentrum.
        Het model geeft geen medisch advies. Zoek bij acute nood direct hulp via
        112.
      </p>
      <h2>Bronnen en controle</h2>
      {Object.entries(sources).map(([k, s]) => (
        <article key={k}>
          <Cite id={k as keyof typeof sources} />
          <p>{s.topic}</p>
          <small>
            {s.area} · gecontroleerd {s.checked} ·{" "}
            {s.published
              ? "eerste publicatie " + s.published
              : "publicatiedatum niet vastgesteld"}
          </small>
        </article>
      ))}
    </>
  );
}
