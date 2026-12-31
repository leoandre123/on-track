import styles from "./Train.module.css";

type TrainProps = {
  score: number;
  imgUrl?: string;
};

export default function Train({ score, imgUrl }: TrainProps) {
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
        <img className={styles.img} src={imgUrl} />
        <div className={styles.fg} />
        <span className={styles.score}>{score}</span>
      </div>
    </>
  );
}
