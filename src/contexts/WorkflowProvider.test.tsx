import type React from "react";
import { WorkflowProvider } from "./WorkflowProvider";
import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react"
import { useWorkflowActions, useWorkflowData } from "../hooks/useWorkflow";

function createWrapper() {
  return function Wrapper({ children } : {children: React.ReactNode}) {
    return(
      <WorkflowProvider>
        {children}
      </WorkflowProvider>
    )
  }
}

describe('WorlflowProvider', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should add a new node', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    const initialCount = result.current.workflow.nodeIds.length;

    act(() => {
      result.current.actions.addNode();
    });

    expect(result.current.workflow.nodeIds).toHaveLength(initialCount + 1);

    const newNodeId = result.current.workflow.nodeIds.at(-1)!;

    expect(result.current.workflow.nodesById[newNodeId]).toMatchObject({
      id: newNodeId,
      name: 'New Node',
      method: 'GET'
    });

  });

  it('should update node config without overwriting other fields', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    act(() => {
      result.current.actions.updateNode('2', {
        config: {
          url: 'https://api.example.com/posts'
        }
      });
    });

    const updateNode = result.current.workflow.nodesById['2'];

    expect(updateNode.config.url).toBe('https://api.example.com/posts');
    expect(updateNode.config.headers.contentType).toBe('application/json');
    expect(updateNode.config.headers.authorization).toBe('Bearer token');
  });

  it('should delete node and its connected edge', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    act(() => {
      result.current.actions.addEdge('1', '2');
      result.current.actions.addEdge('2', '3');
      result.current.actions.addEdge('3', '4');
    });

    expect(result.current.workflow.edges).toHaveLength(3);

    act(() => {
      result.current.actions.deleteNode('2');
    });

    expect(result.current.workflow.nodesById['2']).toBeUndefined();
    expect(result.current.workflow.nodeIds).not.toContain('2');

    expect(result.current.workflow.edges).toHaveLength(1);
    expect(result.current.workflow.edges[0]).toMatchObject({
      source: '3',
      target: '4'
    });
  });

  it('should add an edge between two existing nodes', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    act(() => {
      result.current.actions.addEdge('1', '2');
    });

    expect(result.current.workflow.edges).toHaveLength(1);
    expect(result.current.workflow.edges[0]).toMatchObject({
      source: '1',
      target: '2'
    });
    expect(result.current.workflow.edges[0].id).toBeTruthy();
  });

  it('should not add edge when source node does not exist', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    act(() => {
      result.current.actions.addEdge('999', '2');
    });

    expect(result.current.workflow.edges).toHaveLength(0);
  });

  it('should not add edge when target node does not exist', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    act(() => {
      result.current.actions.addEdge('1', '999');
    });

    expect(result.current.workflow.edges).toHaveLength(0);
  });

  it('should not add edge when source and target are the same', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    act(() => {
      result.current.actions.addEdge('1', '1');
    });

    expect(result.current.workflow.edges).toHaveLength(0);
  });

  it('should not add duplicate edges', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    act(() => {
      result.current.actions.addEdge('1', '2');
      result.current.actions.addEdge('1', '2');
    });

    expect(result.current.workflow.edges).toHaveLength(1);
  });

  it('should undo adding a node', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    const initialCount = result.current.workflow.nodeIds.length;

    act(() => {
      result.current.actions.addNode();
    });

    expect(result.current.workflow.nodeIds).toHaveLength(initialCount + 1);
    expect(result.current.actions.canUndo).toBe(true);

    act(() => {
      result.current.actions.undo();
    });

    expect(result.current.workflow.nodeIds).toHaveLength(initialCount);
    expect(result.current.actions.canUndo).toBe(false);
    expect(result.current.actions.canRedo).toBe(true);
  });

  it('should not undo when there is no history', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    const initialWorkflow = result.current.workflow;

    act(() => {
      result.current.actions.undo();
    });

    expect(result.current.workflow).toBe(initialWorkflow);
    expect(result.current.actions.canUndo).toBe(false);
    expect(result.current.actions.canRedo).toBe(false);
  });

  it('should redo an undone action', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    const initialCount = result.current.workflow.nodeIds.length;

    act(() => {
      result.current.actions.addNode();
    });

    const countAfterAdd = result.current.workflow.nodeIds.length;

    act(() => {
      result.current.actions.undo();
    });
    
    expect(result.current.workflow.nodeIds).toHaveLength(initialCount);

    act(() => {
      result.current.actions.redo();
    });

    expect(result.current.workflow.nodeIds).toHaveLength(countAfterAdd);
    expect(result.current.actions.canUndo).toBe(true);
    expect(result.current.actions.canRedo).toBe(false);
  });

  it('should support multiple undo and redo operations', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    const initialCount = result.current.workflow.nodeIds.length;

    act(() => {
      result.current.actions.addNode();
      result.current.actions.addNode();
    });
    expect(result.current.workflow.nodeIds).toHaveLength(initialCount + 2);
    
    act(() => {
      result.current.actions.undo();
      result.current.actions.undo();
    });
    expect(result.current.workflow.nodeIds).toHaveLength(initialCount);
    expect(result.current.actions.canUndo).toBe(false);
    expect(result.current.actions.canRedo).toBe(true);

    act(() => {
      result.current.actions.redo();
      result.current.actions.redo();
    });
    expect(result.current.workflow.nodeIds).toHaveLength(initialCount + 2);
    expect(result.current.actions.canUndo).toBe(true);
    expect(result.current.actions.canRedo).toBe(false);
  });

  it('should clear future history after new action', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    act(() => {
      result.current.actions.addNode();
      result.current.actions.addNode();
    });
    
    act(() => {
      result.current.actions.undo();
    });
    expect(result.current.actions.canRedo).toBe(true);

    act(() => {
      result.current.actions.addNode();
    });
    expect(result.current.actions.canRedo).toBe(false);
  });

  it('should delete an edge', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    act(() => {
      result.current.actions.addEdge('1', '2');
      result.current.actions.addEdge('2', '3');
    });
    
    const edgeToDelete = result.current.workflow.edges[0];
    const edgeToKeep = result.current.workflow.edges[1];

    act(() => {
      result.current.actions.deleteEdge(edgeToDelete.id);
    });
    expect(result.current.workflow.edges).toHaveLength(1);
    expect(result.current.workflow.edges[0].id).toBe(edgeToKeep.id);
  });

  it('should keep edges unchanged when deleting a non-existing edge', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    act(() => {
      result.current.actions.addEdge('1', '2');
    });
    
    const initialEdges = result.current.workflow.edges;

    act(() => {
      result.current.actions.deleteEdge('non-existing-id');
    });
    expect(result.current.workflow.edges).toBe(initialEdges);
  });

  it('should import workflow successfully', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    const importedWorkflow = {
      nodesById: {
        imported: {
          ...result.current.workflow.nodesById['1'],
          id: 'imported',
          name: 'Imported Node'
        }
      },
      nodeIds: ['imported'],
      edges: []
    };

    act(() => {
      result.current.actions.importWorkflow(importedWorkflow);
    });
    expect(result.current.workflow.nodeIds).toEqual(['imported']);
    expect(result.current.workflow.nodesById['imported'].name).toBe('Imported Node');
    expect(result.current.workflow.edges).toEqual([]);
  });

  it('should undo imported workflow', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    const originalNodeIds = [...result.current.workflow.nodeIds];

    const importedWorkflow = {
      nodesById: {
        imported: {
          ...result.current.workflow.nodesById['1'],
          id: 'imported',
          name: 'Imported Node'
        }
      },
      nodeIds: ['imported'],
      edges: []
    };

    act(() => {
      result.current.actions.importWorkflow(importedWorkflow);
    });
    expect(result.current.workflow.nodeIds).toEqual(['imported']);

    act(() => {
      result.current.actions.undo();
    });
    expect(result.current.workflow.nodeIds).toEqual(originalNodeIds);
    expect(result.current.actions.canUndo).toBe(false);
    expect(result.current.actions.canRedo).toBe(true);
  });

  it('should redo imported workflow', () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    const importedWorkflow = {
      nodesById: {
        imported: {
          ...result.current.workflow.nodesById['1'],
          id: 'imported',
          name: 'Imported Node'
        }
      },
      nodeIds: ['imported'],
      edges: []
    };

    act(() => {
      result.current.actions.importWorkflow(importedWorkflow);
    });

    act(() => {
      result.current.actions.undo();
    });
    expect(result.current.actions.canRedo).toBe(true);

    act(() => {
      result.current.actions.redo();
    });
    expect(result.current.workflow.nodeIds).toEqual(['imported']);
    expect(result.current.workflow.nodesById['imported'].name).toBe('Imported Node');
    expect(result.current.actions.canUndo).toBe(true);
    expect(result.current.actions.canRedo).toBe(false);
  });

  it('should save workflow to localStorage when workflow changes', async () => {
    const { result } = renderHook(() => (
      {
        workflow: useWorkflowData(),
        actions: useWorkflowActions()
      }),
      {
        wrapper: createWrapper()
      }
    );

    act(() => {
      result.current.actions.addNode();
    });

    const newNodeId = result.current.workflow.nodeIds.at(-1);

    await waitFor(() => {
      const savedWorkflow = JSON.parse(localStorage.getItem('mini-workflow-editor')!);
      expect(savedWorkflow.nodeIds).toContain(newNodeId);
      expect(savedWorkflow.nodesById[newNodeId!].name).toBe('New Node');
    });
  });

  it('should restore workflow from localStorage', () => {
    const savedNode = {
      id: 'saved',
      name: 'Saved Node',
      description: 'Test node',
      method: 'GET' as const,
      position: { x: 100, y: 100 },
      config: {
        url: '',
        headers: {
          contentType: 'application/json',
          authorization: '',
        },
      },
    };
    
    const savedWorkflow = {
      nodesById: {
        saved: {
          ...savedNode,
        }
      },
      nodeIds: ['saved'],
      edges: []
    };

    localStorage.setItem('mini-workflow-editor', JSON.stringify(savedWorkflow));
    
    const { result } = renderHook(
      () => useWorkflowData(),
      { wrapper: createWrapper() }
    );
    expect(result.current.nodeIds).toEqual(['saved']);
    expect(result.current.nodesById['saved'].name).toBe('Saved Node');
  });

  it('should use initial workflow when localStorage contains invalid JSON', () => {
    localStorage.setItem('mini-workflow-editor', '{ invalid json }');
    
    const { result } = renderHook(
      () => useWorkflowData(),
      { wrapper: createWrapper() }
    );
    expect(result.current.nodeIds).toEqual(['1', '2', '3', '4']);
    expect(result.current.nodesById['1'].name).toBe('Start');
  });

  it('should use initial workflow when localStorage contains invalid workflow structure', () => {
    const invalidWorkflow = {
      nodesById: {},
      nodeIds: 'not-an-array',
      edges: []
    };
    
    localStorage.setItem('mini-workflow-editor', JSON.stringify(invalidWorkflow));
    
    const { result } = renderHook(
      () => useWorkflowData(),
      { wrapper: createWrapper() }
    );
    expect(result.current.nodeIds).toEqual(['1', '2', '3', '4']);
    expect(result.current.nodesById['1'].name).toBe('Start');
  });

  it('should use initial workflow when localStorage contains invalid node data', () => {
    const invalidWorkflow = {
      nodesById: {
        '1': null
      },
      nodeIds: ['1'],
      edges: []
    };
    
    localStorage.setItem('mini-workflow-editor', JSON.stringify(invalidWorkflow));
    
    const { result } = renderHook(
      () => useWorkflowData(),
      { wrapper: createWrapper() }
    );
    expect(result.current.nodeIds).toEqual(['1', '2', '3', '4']);
    expect(result.current.nodesById['1'].name).toBe('Start');
  });

});