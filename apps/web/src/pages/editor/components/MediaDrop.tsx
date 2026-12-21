import { Group, Progress, Text } from "@mantine/core";
import { Dropzone } from "@mantine/dropzone";
import { useState } from "react";
import { uploadMedia } from "../../../lib/api/media";
import { VideoIcon } from "lucide-react";

type Props = {
  projectId: string;
  accept: string[];
  value?: string;
  onUploaded: (fileName: string) => void;
};

export function MediaDrop({ projectId, accept, value, onUploaded }: Props) {
  const [progress, setProgress] = useState<number | null>(null);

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
    <Dropzone
      onDrop={(files) => console.log("accepted files", files)}
      onReject={(files) => console.log("rejected files", files)}
      maxSize={5 * 1024 ** 2}
      accept={accept}
      bd="1px dashed gray"
      bdrs="sm">
      <Group
        justify="center"
        gap="xl"
        mih={120}
        style={{ pointerEvents: "none" }}>
        <Dropzone.Idle>
          <VideoIcon size={52} color="var(--mantine-color-dimmed)" />
        </Dropzone.Idle>

        <div>
          <Text size="xl" inline>
            Drag images here or click to select files
          </Text>
          <Text size="sm" c="dimmed" inline mt={7}>
            Attach as many files as you like, each file should not exceed 5mb
          </Text>
        </div>
      </Group>
    </Dropzone>
  );
}
