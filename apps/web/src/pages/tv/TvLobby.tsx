import styles from "./TvLobby.module.css";
import { QRCodeSVG } from "qrcode.react";
import themeUrl from "../../assets/theme.mp3";
import { useGame } from "../../lib/game/useGame";

const theme = new Audio(themeUrl);

export default function TvLobby() {
  const game = useGame();

  const joinUrl = `${window.location.origin}/play`;

  return (
    <>
      <h1 className={styles.title}>På Spåret</h1>
      <p>Waiting for players to join...</p>
      <QRCodeSVG
        value={joinUrl}
        size={256}
        marginSize={1}
        className={styles.qr}
      />
      <br></br>
    </>
  );
}
