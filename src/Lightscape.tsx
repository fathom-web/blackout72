import styles from "./styles.module.css";

export function Lightscape({
  lit,
  light = 0,
  sun = 0,
  weather = "Helder",
}: {
  lit: boolean;
  light?: number;
  sun?: number;
  weather?: string;
}) {
  const clouds = weather !== "Helder";
  return (
    <div aria-hidden="true" className={styles.scene}>
      <div className={styles.evening} style={{ opacity: lit ? 1 : 0 }} />
      <div
        className={styles.day}
        style={{
          opacity: light,
          filter:
            "brightness(" +
            (0.65 + sun * 0.35) +
            ") saturate(" +
            (clouds ? 0.25 : 1) +
            ")",
        }}
      />
      {weather === "Regen" && <div className={styles.rain} />}
    </div>
  );
}
