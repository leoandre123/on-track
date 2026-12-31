import { Button, Card, Group, Stack, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import type { Player } from "@on-track/shared";

export default function PlayerCard({
  player,
  onKick,
  onAddScore,
}: {
  player: Player;
  onKick: () => void;
  onAddScore: (pts: number) => void;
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
      <Stack>
        <Group grow>
          <Text>{player.name}</Text>
          <Text ta="right">{player.score}</Text>
          <Button color="red" onClick={kick}>
            Kick
          </Button>
        </Group>
        <Group grow>
          <Button size="xs" color="red" onClick={() => onAddScore(-3)}>
            -3
          </Button>
          <Button size="xs" color="red" onClick={() => onAddScore(-1)}>
            -1
          </Button>
          <Button size="xs" color="blue" onClick={() => onAddScore(1)}>
            +1
          </Button>
          <Button size="xs" color="blue" onClick={() => onAddScore(3)}>
            +3
          </Button>
        </Group>
      </Stack>
    </Card>
  );
}
