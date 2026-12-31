import { Box, Stack } from "@mantine/core";
import styles from "./TvLobby.module.css";
import { QRCodeSVG } from "qrcode.react";
import { WorldMap } from "@/components/WorldMapGl";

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
      <Box pos="absolute" inset={0} style={{ visibility: "hidden" }}>
        <WorldMap />
      </Box>
    </Stack>
  );
}
