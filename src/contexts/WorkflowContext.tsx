import { createContext } from "react";
import type { WorkflowEdge, WorkflowNode, WorkflowNodeUpdates } from "../types/workflow";

export type WorkflowState = {
  nodesById: Record<string, WorkflowNode>;
  nodeIds: string[];
  edges: WorkflowEdge[];
};

type WorkflowActions = {
  addNode: () => void;
  updateNode: (id: string, updates: WorkflowNodeUpdates) => void;
  deleteNode: (id: string) => void;
  addEdge: (src: string, target: string) => void;
  deleteEdge: (id: string) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  importWorkflow: (workflow: WorkflowState) => void;
}

export const WorkflowDataContext = createContext<WorkflowState | null>(null);
export const WorkflowActionContext = createContext<WorkflowActions | null>(null);