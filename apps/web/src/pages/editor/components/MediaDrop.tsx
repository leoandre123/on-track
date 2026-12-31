import { Button, Center, Group, Progress, Stack, Text } from "@mantine/core";
import { Dropzone, IMAGE_MIME_TYPE } from "@mantine/dropzone";
import { useState } from "react";
import { getMediaUrl, uploadMedia } from "../../../lib/api/media";
import { Upload } from "lucide-react";
import type { Media, MediaKind } from "@on-track/shared";
import MediaPreview from "../../../components/MediaPreview";
import "@mantine/core/styles.css";
import "@mantine/dropzone/styles.css";
import { useRef } from "react";

type Props = {
  projectId: string;
  mediaKind: MediaKind;
  value?: string;
  onUploaded?: (media: Media) => void;
  onDrop?: (files: File[]) => void;
};

const ACCEPT: Record<MediaKind, string[]> = {
  VIDEO: ["video/mp4", "video/webm"],
  AUDIO: ["audio/*"],
  IMAGE: IMAGE_MIME_TYPE,
};

export function MediaDrop({
  projectId,
  mediaKind,
  value,
  onUploaded,
  onDrop,
}: Props) {
  const [progress, setProgress] = useState<number | null>(null);
  const openRef = useRef<() => void>(null);

  onDrop ??= async (files: File[]) => {
    setProgress(0);
    try {
      const media = await uploadMedia(projectId, files[0], setProgress);
      onUploaded?.(media);
    } finally {
      setProgress(null);
    }
  };

  return (
    <Stack>
      <Dropzone
        openRef={openRef}
        multiple={false}
        onDrop={onDrop}
        maxSize={500 * 1024 ** 2}
        accept={ACCEPT[mediaKind]}
        variant="light"
        acceptColor="blue"
        rejectColor="red"
        h={200}
        w="100%"
        styles={{ inner: { height: "100%" } }}>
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
                <Progress value={progress ?? 0 * 100} w="100%" />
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
