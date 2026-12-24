import { Paper, Text } from "@mantine/core";
import type { ProjectInfo } from "@on-track/shared";
import styles from "./ProjectCard.module.css";

type Props = {
  project: ProjectInfo;
  onClick?: () => void;
  selected?: boolean;
};

export default function ProjectCard({ project, onClick, selected }: Props) {
  return (
    <Paper
      withBorder
      className={`${styles.card} ${selected ? styles.active : ""}`}
      p="xs"
      onClick={onClick}
    >
      <Text>{project.name}</Text>
      <Text size="xs">{project.id}</Text>
    </Paper>
  );
}
