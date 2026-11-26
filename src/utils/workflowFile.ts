import type { WorkflowState } from "../contexts/WorkflowContext";

export function exportWorkflow(workflow: WorkflowState) {
  const json = JSON.stringify(workflow, null, 2);
  const blob = new Blob([json], {
    type: 'application/json'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'workflow.json';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseWorkflow(json: string): WorkflowState {
  const parsed = JSON.parse(json);
  
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('nodesById' in parsed) ||
    !('nodeIds' in parsed) ||
    !('edges' in parsed)
  ) {
    throw new Error('Invalid workflow JSON format');
  }

  if (
    typeof parsed.nodesById !== 'object' ||
    parsed.nodesById === null ||
    Array.isArray(parsed.nodesById) ||
    !Array.isArray(parsed.nodeIds) ||
    !Array.isArray(parsed.edges)
  ) {
    throw new Error('Invalid workflow data');
  }

  return parsed as WorkflowState;
}