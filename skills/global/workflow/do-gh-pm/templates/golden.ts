import type { View } from "./types.ts";

export interface GoldenView extends View {
  groupBy?: "Status";
  dateField?: string;
}

export interface ManualSteps {
  reenable: string[];
  setStatusOnAdd: string[];
  enableWhenCopiedDisabled: string[];
    leaveOff: string[];
}

export interface GoldenProject {
  archetype: string;
  owner: string;
  number: number;
  nodeId: string;
  readyFilter: string;
  completedStatus: string;
  views: GoldenView[];
  manualSteps: ManualSteps;
}

export const GOLDEN_OWNER = "Gentle-Art-Technologies";

const SHARED_VIEWS: GoldenView[] = [
  { name: "Board by Status", layout: "BOARD", groupBy: "Status" },
  { name: "Roadmap", layout: "ROADMAP", dateField: "Target Date" },
  { name: "View 1", layout: "TABLE" },
];

const SHARED_MANUAL: ManualSteps = {
  reenable: ["Auto-add to project"],
  setStatusOnAdd: ["Item added to project"],
  enableWhenCopiedDisabled: ["Item closed", "Auto-close issue", "Auto-archive"],
    leaveOff: ["Pull request linked", "Pull request merged"],
};

function golden(
  archetype: string,
  number: number,
  nodeId: string,
  readyFilter: string,
  completedStatus: string,
): GoldenProject {
  return {
    archetype,
    owner: GOLDEN_OWNER,
    number,
    nodeId,
    readyFilter,
    completedStatus,
    views: [
      ...SHARED_VIEWS,
      { name: "Ready", layout: "TABLE", filter: readyFilter },
    ],
    manualSteps: SHARED_MANUAL,
  };
}

export const GOLDEN_PROJECTS: Record<string, GoldenProject> = {
  "solo-software": golden("solo-software", 2, "PVT_kwDOEaJtNs4BblYQ", 'status:"In Progress",Ready', "Done"),
  "content-pipeline": golden("content-pipeline", 3, "PVT_kwDOEaJtNs4BblYR", "status:Drafting,Editing,Review", "Published"),
  "research-tracker": golden("research-tracker", 4, "PVT_kwDOEaJtNs4BblYT", 'status:Investigating,"Evidence Gathered"', "Concluded"),
  "life-os-tasks": golden("life-os-tasks", 5, "PVT_kwDOEaJtNs4BblYU", 'status:Next,"In Progress"', "Done"),
  "open-source-repo": golden("open-source-repo", 6, "PVT_kwDOEaJtNs4BblYY", 'status:Accepted,"In Progress","In Review"', "Done"),
};

export function goldenFor(sourceOwner: string | undefined, sourceProject: number | undefined): GoldenProject | undefined {
  if (sourceProject === undefined) return undefined;
  return Object.values(GOLDEN_PROJECTS).find(
    (project) =>
      project.number === sourceProject &&
      (sourceOwner === undefined || project.owner.toLowerCase() === sourceOwner.toLowerCase()),
  );
}
