// editor/useProject.ts
import { useCallback, useEffect, useState } from "react";
import { useDebouncedCallback } from "@mantine/hooks";
import { produce } from "immer";
import type {
  GameStep,
  GameStepBase,
  GameStepKind,
  Project,
} from "@on-track/shared";
import { HttpError, httpGet, httpSend } from "../../lib/api/http";
import { uuid } from "../../lib/utils";

export type SaveState = "saved" | "saving" | "error";
export type LoadState = "idle" | "loading" | "ready" | "notFound" | "error";

export function useProject(projectId: string | null) {
  const [project, setProject] = useState<Project | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("idle");
  const [saveState, setSaveState] = useState<SaveState>("saved");

  const save = useDebouncedCallback(async (id: string, p: Project) => {
    setSaveState("saving");
    try {
      await httpSend("PUT", `/api/projects/${id}`, p);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }, 1000);

  useEffect(() => {
    setProject(null);
    if (!projectId) {
      setLoadState("idle");
      return;
    }

    let cancelled = false;
    setLoadState("loading");
    httpGet<Project>(`/api/projects/${projectId}`)
      .then((p) => {
        if (cancelled) return;
        setProject(p);
        setLoadState("ready");
      })
      .catch((e) => {
        if (cancelled) return;
        setLoadState(
          e instanceof HttpError && e.status === 404 ? "notFound" : "error",
        );
      });

    return () => {
      cancelled = true;
      save.flush(); // write pending edits to the *old* project before switching
    };
  }, [projectId]);

  const updateProject = useCallback(
    (fn: (p: Project) => void) => {
      if (!projectId) return;
      setProject((current) => {
        if (!current) return current;
        const next = produce(current, fn);
        save(projectId, next);
        return next;
      });
    },
    [projectId, save],
  );

  const addStep = useCallback(
    (kind: GameStepKind) => {
      updateProject((p) => {
        p.plan.push(newStep(kind));
      });
    },
    [updateProject],
  );

  const updateStep = useCallback(
    (id: string, fn: (s: GameStep) => void) =>
      updateProject((p) => {
        const s = p.plan.find((x) => x.id === id);
        if (s) fn(s);
      }),
    [updateProject],
  );

  const removeStep = useCallback(
    (id: string) => {
      updateProject((p) => {
        p.plan = p.plan.filter((x) => x.id != id);
      });
    },
    [updateProject],
  );

  const moveStep = useCallback(
    (from: number, to: number) =>
      updateProject((p) => {
        if (to < 0 || to >= p.plan.length || from === to) return;
        const [moved] = p.plan.splice(from, 1);
        p.plan.splice(to, 0, moved);
      }),
    [updateProject],
  );

  return {
    project,
    loadState,
    saveState,
    updateProject,
    updateStep,
    addStep,
    removeStep,
    moveStep,
  };
}

function newStep(kind: GameStepKind): GameStep {
  const base: GameStepBase = {
    id: uuid(),
    notes: "",
  };

  switch (kind) {
    case "jingle":
      return { ...base, kind: "jingle", type: "intro" };
    case "trip":
      return {
        ...base,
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
        destinationCoords: [0, 0],
      };
    case "question":
      return {
        ...base,
        kind: "question",
        questions: [
          { question: "", answer: "" },
          { question: "", answer: "" },
        ],
      };
    case "music":
      return { ...base, kind: "music", questions: [] };
    case "closest":
      return {
        ...base,
        kind: "closest",
        locations: [
          { mediaId: "", coords: [0, 0] },
          { mediaId: "", coords: [0, 0] },
          { mediaId: "", coords: [0, 0] },
          { mediaId: "", coords: [0, 0] },
          { mediaId: "", coords: [0, 0] },
        ],
      };
  }
}
