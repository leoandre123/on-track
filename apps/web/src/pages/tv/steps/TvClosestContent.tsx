import { useGame } from "@/lib/game/useGame";
import { Box, Image } from "@mantine/core";
import {
  averageLonLat,
  distanceKm,
  formatDistance,
  zoomToFit,
  type ActiveStepOf,
  type LonLat,
} from "@on-track/shared";
import { AnimatePresence, motion } from "motion/react";
import { getActiveGameMediaUrl } from "@/lib/api/media";
import { WorldMap, type MapKeyframe } from "@/components/WorldMapGl";
import { useMemo } from "react";

const WORLD = { center: [0, 20] as LonLat, zoom: 1 };

function fitPins(pins: LonLat[]) {
  if (!pins.length) return WORLD;
  const lons = pins.map((p) => p[0]);
  const lats = pins.map((p) => p[1]);
  const min: LonLat = [Math.min(...lons), Math.min(...lats)];
  const max: LonLat = [Math.max(...lons), Math.max(...lats)];
  // the limit of 8 stops it from zooming in too far on a single pin
  const zoom = Math.max(1, Math.min(zoomToFit(min, max), 8));
  return { center: averageLonLat(min, max), zoom };
}

export default function TvClosestContent({
  step,
}: {
  step: ActiveStepOf<"closest">;
}) {
  const game = useGame();
  const { config, state: stepState } = step;

  const location = config.locations[stepState.index];
  const mediaUrl = getActiveGameMediaUrl(location.mediaId);

  // Time's up: zoom in on the guesses. Result: also fit the correct location.
  const keyframes = useMemo<MapKeyframe[]>(() => {
    const pins = Object.values(stepState.playerPositions);
    const players = fitPins(pins);
    return stepState.round == "result"
      ? [
          { t: 0, ...players },
          { t: 2, ...fitPins([...pins, location.coords]) },
        ]
      : [
          { t: 0, ...WORLD },
          { t: 2, ...players },
        ];
  }, [stepState.round, stepState.index]);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={(stepState.round == "playing") + ""}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
          width: "100%",
          height: "100%",
        }}>
        {stepState.round == "playing" && (
          <Box pos="relative" h="100%">
            <Image src={mediaUrl} />
          </Box>
        )}

        {(stepState.round == "timeup" || stepState.round == "result") && (
          <Box pos="relative" h="100%">
            <WorldMap
              keyframes={keyframes}
              markers={[
                ...(stepState.round == "result"
                  ? [
                      {
                        coords: location.coords,
                        text: location.location,
                        color: "green",
                      },
                    ]
                  : []),
                ...game
                  .state!.players.filter((p) => stepState.playerPositions[p.id])
                  .map((p) => {
                    const pos = stepState.playerPositions[p.id];
                    return {
                      coords: pos,
                      text:
                        stepState.round == "result"
                          ? `${p.name} ${formatDistance(distanceKm(pos, location.coords))}`
                          : p.name,
                    };
                  }),
              ]}
            />
          </Box>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
