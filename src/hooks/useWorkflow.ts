import { type WorkflowState } from "../contexts/WorkflowContext";
import { useAppDispatch, useAppSelector } from "./hook";
import { addNode, deleteNode, updateNode, addEdge, deleteEdge, importWorkflow } from "../store/workflowSlice";
import type { WorkflowNodeUpdates } from "../types/workflow";
import { redo, undo } from "../store/undoable";
import { useMemo } from "react";

export function useWorkflowData() {
  return useAppSelector(state => state.workflow.present);
}

export function useWorkflowActions() {
  const dispatch = useAppDispatch();
  const canUndo = useAppSelector(state => state.workflow.past.length > 0);
  const canRedo = useAppSelector(state => state.workflow.future.length > 0);

  return useMemo(() => ({
    addNode: () => dispatch(addNode()),
    updateNode: (id: string, updates: WorkflowNodeUpdates) => dispatch(updateNode(id, updates)),
    deleteNode: (id: string) => dispatch(deleteNode(id)),
    addEdge: (source: string, target: string) => dispatch(addEdge(source, target)),
    deleteEdge: (id: string) => dispatch(deleteEdge(id)),
    importWorkflow: (workflow: WorkflowState) => dispatch(importWorkflow(workflow)),
    undo: () => dispatch(undo()),
    redo: () => dispatch(redo()),
    canUndo,
    canRedo
  }), [dispatch, canUndo, canRedo]);
}