import "@mantine/core/styles.css";
import { AppShell, Button, Group, MantineProvider, Text } from "@mantine/core";
import { type GameStepKind, type ProjectInfo } from "@on-track/shared";
import { useEffect, useState } from "react";
import { httpGet, httpPost } from "../../lib/api/http";
import { GetStepName, StepIcon } from "./components/GameSteps/EditorGameStep";
import { modals, ModalsProvider } from "@mantine/modals";
import { useNavigate, useParams } from "react-router";
import ProjectPickerModal from "./components/ProjectPickerModal";
import { useProject } from "./useProject";
import PlanList from "./components/PlanList";
import ProjectProperties from "./ProjectProperties";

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
  const { projectId = null } = useParams();
  const {
    project,
    updateProject,
    loadState,
    updateStep,
    addStep,
    removeStep,
    moveStep,
  } = useProject(projectId);
  const [projects, setProjects] = useState<ProjectInfo[]>([]);
  const [switching, setSwitching] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (loadState === "ready")
      localStorage.setItem("editor.lastProject", projectId!);
    if (loadState === "notFound") {
      localStorage.removeItem("editor.lastProject");
      navigate("/editor", { replace: true });
    }
  }, [loadState]);

  useEffect(() => {
    httpGet<ProjectInfo[]>("/api/projects").then(setProjects);
  }, []);

  function openAddStepDialog() {
    const id = modals.open({
      title: "Add step",
      children: AddStepDialog((k) => {
        addStep(k);
        modals.close(id);
      }),
    });
  }

  function confirmRemoveStep(id: string) {
    modals.openConfirmModal({
      title: "Delete game step?",
      labels: { confirm: "Confirm", cancel: "Cancel" },
      onConfirm: () => removeStep(id),
    });
  }

  async function createProject(name: string) {
    const res = await httpPost<{ id: string }>(`/api/projects/${name}`);
    selectProject(res.id);
  }

  function selectProject(id: string) {
    setSwitching(false);
    navigate(id ? `/editor/${id}` : "/editor");
  }

  return (
    <>
      <AppShell
        navbar={{ width: 280, breakpoint: "sm" }}
        aside={{ width: 320, breakpoint: "md" }}
        padding="md"
        ta="left"
      >
        <AppShell.Navbar p="md">
          {!project ? (
            <Text>No project selected</Text>
          ) : (
            <ProjectProperties
              project={project}
              projectId={projectId!}
              onSwitch={() => {
                setSwitching(true);
              }}
              onUpdate={updateProject}
            />
          )}
        </AppShell.Navbar>

        <AppShell.Main>
          {!projectId && <Text>No project selected</Text>}
          {project && (
            <>
              <Text>Plan</Text>
              <PlanList
                projectId={projectId!}
                plan={project.plan}
                onUpdate={updateStep}
                onRemove={confirmRemoveStep}
                onMove={moveStep}
                onAdd={openAddStepDialog}
              />
            </>
          )}
        </AppShell.Main>

        <AppShell.Aside p="md"></AppShell.Aside>
      </AppShell>
      <ProjectPickerModal
        opened={!projectId || switching}
        projects={projects}
        selectedId={projectId ?? undefined}
        onSelect={selectProject}
        onCreate={createProject}
        canClose={projectId != null}
        onClose={() => setSwitching(false)}
      />
    </>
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
          }}
          leftSection={<StepIcon kind={k} />}
        >
          {GetStepName(k)}
        </Button>
      ))}
    </Group>
  );
}
