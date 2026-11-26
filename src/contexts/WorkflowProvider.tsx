import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import type { WorkflowNode, WorkflowNodeUpdates } from "../types/workflow";
import { WorkflowActionContext, WorkflowDataContext, type WorkflowState } from "./WorkflowContext";

type HistoryState = {
  past: WorkflowState[];
  present: WorkflowState;
  future: WorkflowState[];
};

type WorkflowProviderProps = {
  children: ReactNode;
};

const initWorkFlow: WorkflowState = {
  nodesById: {
    '1': {
      id: '1',
      name: 'Start',
      description: 'Workflow entry point',
      method: 'GET',
      position: { x: 100, y: 100 },
      config: {
        url: '',
        headers: {
          contentType: 'application/json',
          authorization: '',
        },
      },
    },
    '2': {
      id: '2',
      name: 'API Request',
      description: 'Fetch user data',
      method: 'GET',
      position: { x: 400, y: 100 },
      config: {
        url: 'https://api.example.com/users',
        headers: {
          contentType: 'application/json',
          authorization: 'Bearer token',
        },
      },
    },
    '3': {
      id: '3',
      name: 'Condition',
      description: 'Check condition',
      method: 'GET',
      position: { x: 700, y: 100 },
      config: {
        url: 'https://api.example.com/users',
        headers: {
          contentType: 'application/json',
          authorization: 'Bearer token',
        },
      },
    },
    '4': {
      id: '4',
      name: 'Notification',
      description: 'Send notification',
      method: 'GET',
      position: { x: 1000, y: 100 },
      config: {
        url: 'https://api.example.com/users',
        headers: {
          contentType: 'application/json',
          authorization: 'Bearer token',
        },
      },
    }
  },
  nodeIds: ['1', '2', '3', '4'],
  edges: []
};

const STORAGE_KEY = 'mini-workflow-editor';

function getInitHistoryState(): HistoryState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return {
        past: [],
        present: initWorkFlow,
        future: []
      };
    }

    const parsed = JSON.parse(saved);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'nodesById' in parsed &&
      typeof parsed.nodesById === 'object' &&
      parsed.nodesById !== null &&
      'nodeIds' in parsed &&
      Array.isArray(parsed.nodeIds) &&
      'edges' in parsed &&
      Array.isArray(parsed.edges)
    ) {
      return {
        past: [],
        present: parsed as WorkflowState,
        future: []
      };
    }

    return {
      past: [],
      present: initWorkFlow,
      future: []
    };
  } catch {
    return {
      past: [],
      present: initWorkFlow,
      future: []
    };
  }
}

export function WorkflowProvider({children}: WorkflowProviderProps) {
  const [history, setHistory] = useState<HistoryState>(getInitHistoryState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history.present))
  }, [history.present]);

  const commit = useCallback((updater: (current: WorkflowState) => WorkflowState) => {
    setHistory(prev => {
      const next = updater(prev.present);
      
      if (next === prev.present) return prev;

      return {
        past: [...prev.past, prev.present],
        present: next,
        future: []
      }
    });
  }, []);

  const undo = useCallback(() => {
    setHistory(prev => {      
      if (prev.past.length === 0) return prev;
      
      const previous = prev.past[prev.past.length - 1];

      return {
        past: prev.past.slice(0, -1),
        present: previous,
        future: [prev.present, ...prev.future]
      }
    });
  }, []);

  const redo = useCallback(() => {
    setHistory(prev => {
      if (prev.future.length === 0) return prev;

      const next = prev.future[0];

      return {
        past: [...prev.past, prev.present],
        present: next,
        future: prev.future.slice(1)
      };
    })
  }, []);

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const addNode = useCallback(() => {
    const newNode: WorkflowNode = {
      id: crypto.randomUUID(),
      name: 'New Node',
      description: '',
      method: 'GET',
      position: { x: 100, y: 300 },
      config: {
        url: 'https://api.example.com/users',
        headers: {
          contentType: 'application/json',
          authorization: 'Bearer token',
        },
      },
    };

    commit(prev => ({
      ...prev,
      nodesById: {
        ...prev.nodesById,
        [newNode.id]: newNode
      },
      nodeIds: [...prev.nodeIds, newNode.id]
    }));
  }, [commit]);

  const updateNode = useCallback((id: string, updates: WorkflowNodeUpdates) => {
    commit(prev =>{
      const node = prev.nodesById[id];
      
      if (!node) return prev;
      
      return {
        ...prev,
        nodesById: {
          ...prev.nodesById,
          [id]: {
            ...node,
            ...updates,
            config: {
              ...node.config,
              ...updates.config,
              headers: {
                ...node.config.headers,
                ...updates.config?.headers
              }
            }
          }
        }
      }
    });
  }, [commit]);

  const deleteNode = useCallback((id: string) => {
    commit(prev => {
      if (!prev.nodesById[id]) return prev;

      const nodesById = {...prev.nodesById };
      delete nodesById[id];
      return {
        ...prev,
        nodesById,
        nodeIds: prev.nodeIds.filter(nodeId => nodeId !== id),
        edges: prev.edges.filter(edge => edge.source !== id && edge.target !== id)
      }
    });
  }, [commit]);

  const addEdge = useCallback((source: string, target: string) => {
    commit(prev => {
      if (!prev.nodesById[source] || !prev.nodesById[target] || source === target) return prev;

      const alreadyExist = prev.edges.some(edge => edge.source === source && edge.target === target);
      if (alreadyExist) return prev;

      const newEdge = {
        id: crypto.randomUUID(),
        source,
        target
      };
      return {
        ...prev,
        edges: [...prev.edges, newEdge]
      }
    });
  }, [commit]);

  const deleteEdge = useCallback((id: string) => {
    commit(prev => ({
      ...prev,
      edges: prev.edges.filter(edge => edge.id !== id)
    }));
  }, [commit]);

  const importWorkflow = useCallback((workflow: WorkflowState) => {
    commit(() => workflow);
  }, [commit]);

  const actionsValue = useMemo(() => ({
    addNode, updateNode, deleteNode, addEdge, deleteEdge, undo, redo, canUndo, canRedo, importWorkflow
  }), [addNode, updateNode, deleteNode, addEdge, deleteEdge, undo, redo, canUndo, canRedo, importWorkflow])

  return (
    <WorkflowDataContext.Provider value={history.present}>
      <WorkflowActionContext.Provider value={actionsValue}>
        {children}
      </WorkflowActionContext.Provider>
    </WorkflowDataContext.Provider>
  );
}