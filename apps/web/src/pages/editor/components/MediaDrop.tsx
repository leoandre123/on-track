import { Box, Button, Center, Group, Paper, Stack, Text } from "@mantine/core";
import { Dropzone, IMAGE_MIME_TYPE } from "@mantine/dropzone";
import { useState } from "react";
import { getMediaUrl, uploadMedia } from "../../../lib/api/media";
import { Upload, VideoIcon } from "lucide-react";
import type { MediaKind } from "@on-track/shared";
import MediaPreview from "../../../components/MediaPreview";
import "@mantine/core/styles.css";
import "@mantine/dropzone/styles.css";
import { useRef } from "react";

type Props = {
  projectId: string;
  mediaKind: MediaKind;
  value?: string;
  onUploaded: (fileName: string) => void;
};

const ACCEPT: Record<MediaKind, string[]> = {
  VIDEO: ["video/mp4", "video/webm"],
  AUDIO: ["audio/*"],
  IMAGE: IMAGE_MIME_TYPE,
};

export function MediaDrop({ projectId, mediaKind, value, onUploaded }: Props) {
  const [progress, setProgress] = useState<number | null>(null);
  const openRef = useRef<() => void>(null);

  async function handleDrop(files: File[]) {
    setProgress(0);
    try {
      const { fileName } = await uploadMedia(projectId, files[0], setProgress);
      onUploaded(fileName);
    } finally {
      setProgress(null);
    }
  }

  return (
    <Stack>
      <Dropzone
        openRef={openRef}
        multiple={false}
        onDrop={handleDrop}
        maxSize={100 * 1024 ** 2}
        accept={ACCEPT[mediaKind]}
        variant="light"
        acceptColor="blue"
        rejectColor="red"
        h={200}
        styles={{ inner: { height: "100%" } }}
      >
        <Dropzone.Idle>
          <Center h="100%">
            {value ? (
              <MediaPreview
                kind={mediaKind}
                src={getMediaUrl(projectId, value)}
              />
            ) : (
              <Stack align="center" p="sm" style={{ pointerEvents: "none" }}>
                <Upload size={52} color="var(--mantine-color-dimmed)" />
                <div>
                  <Text size="md" inline>
                    Drop a file here or browse
                  </Text>
                </div>
              </Stack>
            )}
          </Center>
        </Dropzone.Idle>
        <Dropzone.Accept>
          <Center h="100%"></Center>
        </Dropzone.Accept>
      </Dropzone>
      <Group justify="center">
        <Button onClick={() => openRef.current?.()}>Replace</Button>
        <Button color="red">Remove</Button>
      </Group>
    </Stack>
  );
}
