import { useCallback, useMemo, useState, type ReactNode } from "react"
import type { WorkflowNode, WorkflowNodeUpdates } from "../types/workflow";
import { WorkflowActionContext, WorkflowDataContext, type WorkflowState } from "./WorkflowContext";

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
      config: {
        url: 'https://api.example.com/users',
        headers: {
          contentType: 'application/json',
          authorization: 'Bearer token',
        },
      },
    }
  },
  nodeIds: ['1', '2', '3', '4']
};

export function WorkflowProvider({children}: WorkflowProviderProps) {
  const [workflow, setWorkflow] = useState<WorkflowState>(initWorkFlow);

  const addNode = useCallback(() => {
    const newNode: WorkflowNode = {
      id: crypto.randomUUID(),
      name: 'New Node',
      description: '',
      method: 'GET',
      config: {
        url: 'https://api.example.com/users',
        headers: {
          contentType: 'application/json',
          authorization: 'Bearer token',
        },
      },
    };

    setWorkflow(prev => ({
      ...prev,
      nodesById: {
        ...prev.nodesById,
        [newNode.id]: newNode
      },
      nodeIds: [...prev.nodeIds, newNode.id]
    }));
  }, []);

  const updateNode = useCallback((id: string, updates: WorkflowNodeUpdates) => {
    setWorkflow(prev =>{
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
  }, []);

  const deleteNode = useCallback((id: string) => {
    setWorkflow(prev => {
      const nodesById = {...prev.nodesById };
      delete nodesById[id];
      return {
        ...prev,
        nodesById,
        nodeIds: prev.nodeIds.filter(nodeId => nodeId !== id)
      }
    });
  }, []);

  const actionsValue = useMemo(() => ({
    addNode, updateNode, deleteNode
  }), [addNode, updateNode, deleteNode])

  return (
    <WorkflowDataContext.Provider value={workflow}>
      <WorkflowActionContext.Provider value={actionsValue}>
        {children}
      </WorkflowActionContext.Provider>
    </WorkflowDataContext.Provider>
  );
}