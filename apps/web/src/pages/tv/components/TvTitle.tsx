import styles from "./TvTitle.module.css";

import type { PropsWithChildren } from "react";

export default function TvTitle(props: PropsWithChildren) {
  return <h1 className={styles.tvTitle}>{props.children}</h1>;
}
