import { Box, Card, Stack } from "@mantine/core";
import { type ActiveStepOf } from "@on-track/shared";
import { AnimatePresence, motion } from "motion/react";
import SyncedVideo from "../components/SyncedVideo";
import { getActiveGameMediaUrl } from "@/lib/api/media";

export default function TvQuestionsContent({
  step,
}: {
  step: ActiveStepOf<"question">;
}) {
  const { config, state: stepState } = step;

  const mediaUrl = config.media
    ? getActiveGameMediaUrl(config.media?.file)
    : "";

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={stepState.questionsPhase}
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
        {stepState.questionsPhase == "media" ? (
          <Box pos="relative" h="100%">
            <SyncedVideo playback={stepState.playback} url={mediaUrl} />
          </Box>
        ) : (
          <Stack>
            {config.questions.map((q, i) => (
              <Card key={i}>{q.question}</Card>
            ))}
          </Stack>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
