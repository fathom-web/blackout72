import { useEffect, useState } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { simulate, type Home } from "./engine";
import { Scene } from "./illustration/Scene";
import { Caption, Outcome } from "./Caption";
import { usePlayback } from "./usePlayback";
import "./film.css";

// Keep the short film independent from saved comparisons on the full timeline.
export default function Film({
  home,
  autoplay,
}: {
  home: Home;
  autoplay: boolean;
}) {
  const clock = usePlayback(0, 72);
  const [before, preview] = useState(true);
  const [topic, select] = useState<number | null>(null);
  const [opening, queue] = useState(autoplay);
  const { position, playing, pause, start, reduced } = clock;
  const hour = Math.floor(position);
  const s = simulate(home, "Regionale uitval", position, before);
  const ended = hour === 72;
  const running = opening || playing;
  const label = running
    ? "Pauze"
    : before
      ? "Start de animatie"
      : ended
        ? "Nog een keer"
        : "Ga verder";
  // Let the viewer see the light before the cut, even on a slow first download.
  useEffect(() => {
    if (!opening) return;
    const cancel = () => {
      if (document.hidden) queue(false);
    };
    const timer = window.setTimeout(() => {
      queue(false);
      preview(false);
      start();
    }, 1100);
    document.addEventListener("visibilitychange", cancel);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", cancel);
    };
  }, [opening, start]);
  function stop() {
    queue(false);
    pause();
  }
  function play() {
    preview(false);
    select(null);
    start();
  }
  return (
    <div className="wrap content experience shortFilm">
      <div className="filmHead">
        <h1>Drie dagen zonder stroom</h1>
        <span>Voorbeeld · geen voorspelling</span>
      </div>
      <div className="simpleControls">
        <button className="primary" onClick={running ? stop : play}>
          {running ? (
            <Pause aria-hidden fill="currentColor" />
          ) : ended ? (
            <RotateCcw aria-hidden />
          ) : (
            <Play aria-hidden fill="currentColor" />
          )}
          {label}
        </button>
        <div className="simpleTime">
          <span>
            {before ? "Voor de uitval" : s.grid ? "Stroom terug" : "Stroom uit"}
          </span>
          <span>{before ? "Duur 1½ minuut" : hour + " van 72 uur"}</span>
        </div>
        <progress aria-label="Verstreken uren" value={position} max={72} />
      </div>
      <Scene
        s={s}
        reduced={reduced}
        simple
        topic={topic}
        focus={(i) => {
          stop();
          select(i === topic ? null : i);
        }}
      />
      <div className="simpleNote">
        {before && topic === null ? (
          <p>
            {opening
              ? "De lampen branden nog. Zo valt de stroom uit."
              : "Kijk hoe het thuis verandert als de stroom uitvalt. Je kunt op elk moment pauzeren."}
          </p>
        ) : (
          <Caption topic={topic} s={s} />
        )}
      </div>
      <div className="filmLinks">
        <a href="#stap-voor-stap">Lees het stap voor stap</a>
        <a href="#op-papier">Lijst om af te drukken</a>
        <a href="#tijdlijn">Uitgebreide tijdlijn</a>
      </div>
      {ended && <Outcome s={s} />}
    </div>
  );
}
