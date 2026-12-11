import { describe, expect, it } from "vitest";
import workflowReducer, { addNode, updateNode, addEdge, deleteEdge, deleteNode, importWorkflow } from "./workflowSlice";
import { initWorkFlow } from "./initialWorkflow";

describe('WorkflowSlice', () => {

  it('should add a new node', () => {
    const action = addNode();
    const next = workflowReducer(initWorkFlow, action);

    expect(next.nodeIds).toHaveLength(initWorkFlow.nodeIds.length + 1);
    expect(next.nodesById[action.payload.id]).toMatchObject({
      name: 'New Node',
      method: 'GET'
    });

  });

  it('should update node config without overwriting other fields', () => {
    const action = updateNode('2', {config: { url: 'https://api.example.com/posts'}} );
    const next = workflowReducer(initWorkFlow, action);

    expect(next.nodesById['2'].config.url).toBe('https://api.example.com/posts');
    expect(next.nodesById['2'].config.headers.contentType).toBe('application/json');
    expect(next.nodesById['2'].config.headers.authorization).toBe('Bearer token');
  });

  it('should delete node and its connected edge', () => {
    let next = workflowReducer(initWorkFlow, addEdge('1', '2'));
    next = workflowReducer(next, addEdge('2', '3'));
    next = workflowReducer(next, addEdge('3', '4'));

    expect(next.edges).toHaveLength(3);

    next = workflowReducer(next, deleteNode('2'));

    expect(next.nodesById['2']).toBeUndefined();
    expect(next.nodeIds).not.toContain('2');

    expect(next.edges).toHaveLength(1);
    expect(next.edges[0]).toMatchObject({
      source: '3',
      target: '4'
    });
  });

  it('should add an edge between two existing nodes', () => {
    const next = workflowReducer(initWorkFlow, addEdge('1', '2'));

    expect(next.edges).toHaveLength(1);
    expect(next.edges[0]).toMatchObject({
      source: '1',
      target: '2'
    });
    expect(next.edges[0].id).toBeTruthy();
  });

  it('should not add edge when source node does not exist', () => {
    const next = workflowReducer(initWorkFlow, addEdge('999', '2'));

    expect(next.edges).toHaveLength(0);
  });

  it('should not add edge when target node does not exist', () => {
    const next = workflowReducer(initWorkFlow, addEdge('1', '999'));

    expect(next.edges).toHaveLength(0);
  });

  it('should not add edge when source and target are the same', () => {
    const next = workflowReducer(initWorkFlow, addEdge('1', '1'));

    expect(next.edges).toHaveLength(0);
  });

  it('should not add duplicate edges', () => {
    let next = workflowReducer(initWorkFlow, addEdge('1', '2'));
    next = workflowReducer(next, addEdge('1', '2'));

    expect(next.edges).toHaveLength(1);
  });

  it('should delete an edge', () => {
    let next = workflowReducer(initWorkFlow, addEdge('1', '2'));
    next = workflowReducer(next, addEdge('2', '3'));
    
    const edgeToDelete = next.edges[0];
    const edgeToKeep = next.edges[1];

    next = workflowReducer(next, deleteEdge(edgeToDelete.id));

    expect(next.edges).toHaveLength(1);
    expect(next.edges[0].id).toBe(edgeToKeep.id);
  });

  it('should keep edges unchanged when deleting a non-existing edge', () => {
    let next = workflowReducer(initWorkFlow, addEdge('1', '2'));

    const initialEdges = next.edges;

    next = workflowReducer(next, deleteEdge('non-existing-id'));

    expect(next.edges).toBe(initialEdges);
  });

  it('should import workflow successfully', () => {
    const importedWorkflow = {
      nodesById: {
        imported: {
          ...initWorkFlow.nodesById['1'],
          id: 'imported',
          name: 'Imported Node'
        }
      },
      nodeIds: ['imported'],
      edges: []
    };

    const state = workflowReducer(initWorkFlow, importWorkflow(importedWorkflow));

    expect(state.nodeIds).toEqual(['imported']);
    expect(state.nodesById['imported'].name).toBe('Imported Node');
    expect(state.edges).toEqual([]);
  });
  
});