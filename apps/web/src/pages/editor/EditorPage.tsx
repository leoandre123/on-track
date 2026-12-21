import "@mantine/core/styles.css";
import {
  Accordion,
  AppShell,
  Button,
  Divider,
  Flex,
  Group,
  MantineProvider,
  Modal,
  Select,
  Text,
  TextInput,
  type SelectProps,
} from "@mantine/core";
import {
  type GameStep,
  type GameStepKind,
  type Project,
  type ProjectInfo,
} from "@on-track/shared";
import { useEffect, useState } from "react";
import { httpGet, httpSend } from "../../lib/api/http";
import EditorGameStep from "./components/GameSteps/EditorGameStep";
import { useDebouncedCallback } from "@mantine/hooks";
import { modals, ModalsProvider } from "@mantine/modals";

export default function EditorPage() {
  return (
    <MantineProvider defaultColorScheme="auto">
      <ModalsProvider>
        <EditorContent />
      </ModalsProvider>
    </MantineProvider>
  );
}

function EditorContent() {
  const [projects, setProjects] = useState<ProjectInfo[]>([]);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">(
    "saved",
  );

  function loadProject(id: string | null) {
    setProjectId(id);
    if (id == null) {
      setProject(null);
    } else {
      httpGet<Project>(`/api/projects/${id}`).then(setProject);
    }
  }

  useEffect(() => {
    httpGet<ProjectInfo[]>("/api/projects").then(setProjects);
  }, []);

  const save = useDebouncedCallback(async (id: string, p: Project) => {
    setSaveState("saving");
    try {
      await httpSend("PUT", `/api/projects/${id}`, p);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }, 1000);

  function updateProject(fn: (p: Project) => void) {
    setProject((current) => {
      if (!current) return current;
      const copy = structuredClone(current);
      fn(copy);
      save(projectId!, copy);
      return copy;
    });
  }

  function addStep() {
    const id = modals.open({
      children: AddStepDialog((k) => {
        updateProject((p) => {
          p.plan.push(newStep(k));
          modals.close(id);
        });
      }),
    });
  }
  function editStep(index: number, step: GameStep) {
    updateProject((p) => {
      p.plan[index] = step;
    });
  }

  return (
    <AppShell
      navbar={{ width: 280, breakpoint: "sm" }}
      aside={{ width: 320, breakpoint: "md" }}
      padding="md"
      ta="left">
      <AppShell.Navbar p="md">
        <Flex direction="column" gap="md">
          <ProjectSelect
            projects={projects}
            onChange={loadProject}
            value={projectId}
          />
          <Divider />
          <TextInput label="Name" value={project?.settings.name} />
        </Flex>
      </AppShell.Navbar>

      <AppShell.Main>
        {!projectId && <Text>No project selected</Text>}
        {project && (
          <>
            <Text>Plan</Text>
            <Flex direction="column" gap="sm">
              <Accordion>
                {project?.plan.map((step, i) => (
                  <EditorGameStep
                    id={"" + i}
                    key={i}
                    projectId={projectId!}
                    step={step}
                    onChanged={(p) => {
                      editStep(i, p);
                    }}
                  />
                ))}
              </Accordion>
              <Button
                justify="center"
                fullWidth
                variant="default"
                bd="1px dashed"
                onClick={addStep}>
                +
              </Button>
            </Flex>
          </>
        )}
      </AppShell.Main>

      <AppShell.Aside p="md"></AppShell.Aside>
    </AppShell>
  );
}

function ProjectSelect({
  projects,
  value,
  onChange,
}: {
  projects: ProjectInfo[];
  value: string | null;
  onChange: (id: string | null) => void;
}) {
  const renderOption: SelectProps["renderOption"] = ({ option, checked }) => (
    <Group gap="sm">
      <div>
        <Text size="sm" fw={checked ? 700 : 400}>
          {option.label}
        </Text>
        <Text size="xs" c="dimmed">
          {option.value}
        </Text>
      </div>
    </Group>
  );

  return (
    <Select
      label="Project"
      placeholder="Choose a project"
      data={projects.map((p) => ({ value: p.id, label: p.name }))}
      value={value}
      onChange={onChange}
      renderOption={renderOption}
      searchable
    />
  );
}

function AddStepDialog(onPick: (kind: GameStepKind) => void) {
  const kinds: GameStepKind[] = [
    "trip",
    "question",
    "music",
    "closest",
    "jingle",
  ];
  return (
    <Group>
      {kinds.map((k) => (
        <Button
          key={k}
          variant="default"
          onClick={() => {
            onPick(k);
          }}>
          {k}
        </Button>
      ))}
    </Group>
  );
}

function newStep(kind: GameStepKind): GameStep {
  switch (kind) {
    case "jingle":
      return { kind: "jingle", type: "intro" };
    case "trip":
      return {
        kind: "trip",
        videoUrl: "",
        clues: [
          { points: 10, text: "" },
          { points: 8, text: "" },
          { points: 6, text: "" },
          { points: 4, text: "" },
          { points: 2, text: "" },
        ],
        destination: "",
        destinationCoords: "",
      };
    case "question":
      return { kind: "question", questions: ["", ""] };
    case "music":
      return { kind: "music" };
    case "closest":
      return { kind: "closest" };
  }
}
