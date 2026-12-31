import { WorldMap } from "@/components/WorldMapGl";
import { formatDuration } from "@/lib/format";
import { useGame } from "@/lib/game/useGame";
import { useNow } from "@/lib/useNow";
import { Box, Card, Group, Stack, Text } from "@mantine/core";
import {
  DEFAULT_CLOSEST_DURATION_MS,
  distanceKm,
  formatDistance,
  type ActiveStepOf,
  type ClosestLocation,
  type Player,
} from "@on-track/shared";

export default function ClosestContent() {
  const game = useGame();
  const activeStep = game.state?.activeStep as ActiveStepOf<"closest">;
  const stepState = activeStep.state;
  const config = activeStep.config;

  const now = useNow(250);

  const timePerLoc = config.timePerLocationMs ?? DEFAULT_CLOSEST_DURATION_MS;
  const timeLeft = Math.max(stepState.roundStartedAtMs + timePerLoc - now, 0);

  const target = config.locations[stepState.index].coords;

  const ranking = Object.entries(stepState.playerPositions)
    .map(([playerId, pos]) => ({ playerId, km: distanceKm(pos, target) }))
    .sort((a, b) => a.km - b.km);

  return (
    <Stack>
      <Box h="50vh">
        <WorldMap
          interactable
          markers={[
            {
              coords: target,
              color: "green",
            },
            ...Object.entries(stepState.playerPositions).map(
              ([playerId, pos]) => {
                return {
                  coords: pos,
                  size: 0.5,
                  text: game.state?.players.find((p) => p.id == playerId)?.name,
                };
              },
            ),
          ]}
        />
      </Box>
      <Group grow align="start">
        <Stack>
          {config.locations.map((loc, i) => (
            <LocationCard
              location={loc}
              active={i == stepState.index}
              timeLeft={timeLeft}
            />
          ))}
        </Stack>
        <Stack>
          {ranking.map(({ playerId, km }) => (
            <PlayerCard
              p={game.state?.players.find((p) => p.id == playerId)!}
              dist={km}
              scored={playerId in stepState.points}
            />
          ))}
        </Stack>
      </Group>
    </Stack>
  );
}

function LocationCard({
  location,
  active,
  timeLeft,
}: {
  location: ClosestLocation;
  active: boolean;
  timeLeft: number;
}) {
  return (
    <Card bg={active ? "blue" : ""}>
      <Group>
        <Text>{location.location}</Text>
        <Box flex={1} />
        <Text w="2rem">{active && formatDuration(timeLeft)}</Text>
      </Group>
    </Card>
  );
}

function PlayerCard({
  p,
  dist,
  scored,
}: {
  p: Player;
  dist: number;
  scored: boolean;
}) {
  return (
    <Card bg={scored ? "green" : ""}>
      <Group>
        <Text>{p.name}</Text>
        <Box flex={1} />
        <Text w="4rem">{formatDistance(dist)}</Text>
      </Group>
    </Card>
  );
}
