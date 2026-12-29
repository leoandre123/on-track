import styles from "./TvLobby.module.css";
import { QRCodeSVG } from "qrcode.react";
import { Stack } from "@/components/layout/Flex";

export default function TvLobby() {
  const joinUrl = `${window.location.origin}/play`;

  return (
    <Stack align="center">
      <h1 className={styles.title}>På Spåret</h1>
      <p>Waiting for players to join...</p>
      <QRCodeSVG
        value={joinUrl}
        size={256}
        marginSize={1}
        className={styles.qr}
      />
      <br></br>
    </Stack>
  );
}
