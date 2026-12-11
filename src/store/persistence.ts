import type { WorkflowState } from "../types/workflow";
import { parseWorkflow } from "../utils/workflowFile";
import { initWorkFlow } from "./initialWorkflow";

export const STORAGE_KEY = 'mini-workflow-editor';

export function loadWorkflow(): WorkflowState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return initWorkFlow;
    }
    return parseWorkflow(saved);
  } catch {
    return initWorkFlow;
  }
}

export function saveWorkflow(workflow: WorkflowState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workflow));
}