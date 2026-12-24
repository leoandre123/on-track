import { Card, Group, Text } from "@mantine/core";
import type { Player } from "@on-track/shared";

export default function PlayerCard({ player }: { player: Player }) {
  return (
    <Card>
      <Group grow>
        <Text>{player.name}</Text>
        <Text ta="right">{player.score}</Text>
      </Group>
    </Card>
  );
}
