import type { WorkflowState } from "../contexts/WorkflowContext";

export const initWorkFlow: WorkflowState = {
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