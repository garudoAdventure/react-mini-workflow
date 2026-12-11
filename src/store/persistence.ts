import type { WorkflowState } from "../contexts/WorkflowContext";
import { parseWorkflow } from "../utils/workflowFile";
import { initWorkFlow } from "./initialWorkflow";

const STORAGE_KEY = 'mini-workflow-editor';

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