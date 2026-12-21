import styles from "./Train.module.css";

type TrainProps = {
  score: number;
};

export default function Train({ score }: TrainProps) {
  const scoreX = 50;
  const scoreY = 70;

  const vars = {
    "--score-x": `${scoreX}%`,
    "--score-y": `${scoreY}%`,
  } as React.CSSProperties;

  return (
    <>
      <div className={styles.train} style={vars}>
        <div className={styles.bg} />
        <span className={styles.score}>{score}</span>
        <div className={styles.fg} />
      </div>
    </>
  );
}
