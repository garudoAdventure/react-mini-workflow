import { useContext } from "react";
import { WorkflowDataContext, WorkflowActionContext } from "../contexts/WorkflowContext";

export function useWorkflowData() {
  const context = useContext(WorkflowDataContext);

  if (!context) {
    throw new Error('useWorkflowData must be within WorkflowProvider');
  }

  return context;
}

export function useWorkflowActions() {
  const context = useContext(WorkflowActionContext);

  if (!context) {
    throw new Error('useWorkflowAction must be within WorkflowProvider');
  }

  return context;
}