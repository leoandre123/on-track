import { Button, Card, Group, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import type { Player } from "@on-track/shared";

export default function PlayerCard({
  player,
  onKick,
}: {
  player: Player;
  onKick: () => void;
}) {
  function kick() {
    modals.openConfirmModal({
      title: `Kick ${player.name}`,
      labels: { confirm: "Confirm", cancel: "Cancel" },
      confirmProps: { color: "red" },
      onConfirm: () => onKick(),
    });
  }
  return (
    <Card>
      <Group grow>
        <Text>{player.name}</Text>
        <Text ta="right">{player.score}</Text>
        <Button color="red" onClick={kick}>
          Kick
        </Button>
      </Group>
    </Card>
  );
}
