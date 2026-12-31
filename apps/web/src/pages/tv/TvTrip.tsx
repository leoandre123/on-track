import { useNow } from "@/lib/useNow";
import styles from "./TvTrip.module.css";
import TripVideo from "@/pages/tv/components/TripVideo";
import { Box } from "@mantine/core";
import {
  averageLonLat,
  currentClueIndex,
  playbackPosition,
  zoomToFit,
  type ActiveStepOf,
} from "@on-track/shared";
import { WorldMap, type MapKeyframe } from "@/components/WorldMapGl";
import { useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";

export default function TvTrip({ step }: { step: ActiveStepOf<"trip"> }) {
  const { config, state: stepState } = step;

  const now = useNow(250);
  const playbackMs = playbackPosition(stepState.playback, now);
  const currentClue = config.clues[currentClueIndex(config, playbackMs)];

  const { destinationCoords: to, sourceCoords: from } = config;

  const keyframes = useMemo<MapKeyframe[]>(() => {
    const center = from ? averageLonLat(to, from) : to;
    const startZoom = from ? zoomToFit(to, from) : 16;
    const endZoom = from ? startZoom / 6 : 4;
    return [
      { t: 0, center, zoom: startZoom },
      { t: 1.5, center, zoom: startZoom },
      { t: 4, center, zoom: endZoom },
    ];
  }, [to[0], to[1], from?.[0], from?.[1]]);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={stepState.tripPhase}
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
        {stepState.tripPhase == "trip" ? (
          <Box pos="relative" h="100%">
            <TripVideo config={config} playback={stepState.playback} />
            <p className={styles.ptsTitle}>{currentClue.points}</p>
          </Box>
        ) : (
          <Box w="100%" h="100%">
            <WorldMap
              markers={[
                {
                  coords: config.destinationCoords,
                  text: config.destination.toUpperCase(),
                  color: "#c1441c",
                  size: 1.5,
                },
                ...(config.sourceCoords
                  ? [
                      {
                        coords: config.sourceCoords,
                        text: config.source?.toUpperCase(),
                        color: "#c1441c",
                        size: 0.75,
                      },
                    ]
                  : []),
              ]}
              keyframes={keyframes}
            />
            <p>{config.destination}</p>
          </Box>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
