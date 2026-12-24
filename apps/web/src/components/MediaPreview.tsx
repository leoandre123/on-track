import type { MediaKind } from "@on-track/shared";
import styles from "./MediaPreview.module.css";

export default function MediaPreview({
  kind,
  src,
}: {
  kind: MediaKind;
  src: string;
}) {
  switch (kind) {
    case "VIDEO":
      return (
        <video
          src={src}
          controls
          preload="metadata"
          style={{ width: "100%" }}
          className={styles.media}
        />
      );
    case "IMAGE":
      return <img src={src} className={styles.media} />;
    case "AUDIO":
      return (
        <audio src={src} controls preload="metadata" className={styles.media} />
      );
  }
}
