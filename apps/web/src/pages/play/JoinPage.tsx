import { useEffect, useState } from "react";
import { useGame } from "../../lib/game/useGame";
import { cutOutHead } from "@/lib/cutOutHead";
import {
  Button,
  Card,
  Center,
  FileButton,
  Stack,
  TextInput,
  Title,
} from "@mantine/core";
import Train from "../tv/components/Train";
import { uploadAvatar } from "@/lib/api/media";

export default function JoinPage() {
  const game = useGame();

  const [name, setName] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [photo, setPhoto] = useState<Blob>();

  function joinLobby() {
    if (photo) {
      game.socket.once("lobby:joined", (playerId) => {
        uploadAvatar(playerId, photo).catch(console.error);
      });
    }
    game.socket.emit("player:join", name);
  }

  function handlePhoto(file: File) {
    cutOutHead(file)
      .then((blob) => {
        setPhoto(blob);
        setPreviewUrl(URL.createObjectURL(blob));
      })
      .catch((e) => {
        console.error(e);
        console.error("ERROR!");
      });
  }
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  return (
    <Center className={`fullscreen`}>
      <Card maw="20rem">
        <Stack>
          <Title>Join Lobby</Title>
          <Train score={69} imgUrl={previewUrl} />
          <TextInput
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <FileButton
            accept="image/*"
            capture="user"
            onChange={(file) => {
              if (file) handlePhoto(file);
            }}>
            {(props) => <Button {...props}>Upload image</Button>}
          </FileButton>
          <button onClick={joinLobby} disabled={name.length == 0}>
            {name.length == 0 ? "Enter a name" : `Join as ${name}`}
          </button>
        </Stack>
      </Card>
    </Center>
  );
}
