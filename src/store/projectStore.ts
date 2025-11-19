import { Project } from "@/types/project";
import { create } from "zustand";
import { persist } from "zustand/middleware";

// State và Actions
type State = {
  projects: Project[];
  currentProject?: Project;
};

type Actions = {
  setProjects: (projects: Project[]) => void;
  setCurrentProject: (project: Project) => void;
};

// Default value for state
const defaultStates: State = {
  projects: [],
};

// create store using zustands
export const useProjectStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...defaultStates,
      setProjects: (projects: Project[]) => {
        set({ projects });
      },
      setCurrentProject: (project: Project) => {
        set({ currentProject: project });
      },
    }),
    { name: "projectStore" }
  )
);
