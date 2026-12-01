import type { WorkflowState } from "../contexts/WorkflowContext";
import type { WorkflowEdge, WorkflowNode } from "../types/workflow";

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidNode(node: unknown): node is WorkflowNode {
  if (!isRecord(node)) {
    return false;
  }
  if (
    !isRecord(node.position) ||
    !isRecord(node.config) ||
    !isRecord(node.config.headers)
  ) {
    return false;
  }
  return (
    typeof node.id === 'string' &&
    typeof node.name === 'string' &&
    typeof node.description === 'string' &&
    ['GET', 'POST', 'PUT', 'DELETE'].includes(node.method as string) &&
    typeof node.position.x === 'number' &&
    typeof node.position.y === 'number' &&
    typeof node.config.url === 'string' &&
    typeof node.config.headers.contentType === 'string' &&
    typeof node.config.headers.authorization === 'string'
  );
}

function isValidEdge(edge: unknown): edge is WorkflowEdge {
  if (!isRecord(edge)) {
    return false;
  }
  return (
    typeof edge.id === 'string' &&
    edge.id.trim().length > 0 &&
    typeof edge.source === 'string' &&
    edge.source.trim().length > 0 &&
    typeof edge.target === 'string' &&
    edge.target.trim().length > 0
  );
}

export function parseWorkflow(json: string): WorkflowState {
  const parsed = JSON.parse(json);
  
  if (
    !isRecord(parsed) ||
    !('nodesById' in parsed) ||
    !('nodeIds' in parsed) ||
    !('edges' in parsed)
  ) {
    throw new Error('Invalid workflow JSON format');
  }

  if (
    !isRecord(parsed.nodesById) ||
    !Array.isArray(parsed.nodeIds) ||
    !Array.isArray(parsed.edges)
  ) {
    throw new Error('Invalid workflow data');
  }

  const nodeEntries = Object.entries(parsed.nodesById);
  if (!nodeEntries.every(([id, node]) => {
    return isValidNode(node) && node.id === id;
  })) {
    throw new Error('Invalid workflow node');
  }

  const edges = parsed.edges;
  if (!edges.every(isValidEdge)) {
    throw new Error('Invalid workflow edge');
  }

  const edgeIds = edges.map(edge => edge.id);
  if (new Set(edgeIds).size !== edgeIds.length) {
    throw new Error('Duplicate workflow edge IDs');
  }

  const nodeIdSet = new Set(Object.keys(parsed.nodesById));
  if (!edges.every(edge => 
    nodeIdSet.has(edge.source) &&
    nodeIdSet.has(edge.target)
  )) {
    throw new Error('Invalid workflow edge');
  }

  return parsed as WorkflowState;
}