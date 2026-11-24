import { createContext } from "react";
import type { WorkflowNode, WorkflowNodeUpdates } from "../types/workflow";

export type WorkflowState = {
  nodesById: Record<string, WorkflowNode>;
  nodeIds: string[];
};

type WorkflowActions = {
  addNode: () => void;
  updateNode: (id: string, updates: WorkflowNodeUpdates) => void;
  deleteNode: (id: string) => void;
}

export const WorkflowDataContext = createContext<WorkflowState | null>(null);
export const WorkflowActionContext = createContext<WorkflowActions | null>(null);