import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { WorkflowState } from "../contexts/WorkflowContext";
import { initWorkFlow } from "./initialWorkflow";
import type { WorkflowEdge, WorkflowNode, WorkflowNodeUpdates } from "../types/workflow";

const initialState: WorkflowState = initWorkFlow;

const workflowSlice = createSlice({
  name: 'workflow',
  initialState,
  reducers: {
    addNode: {
      reducer(state, action: PayloadAction<WorkflowNode>) {
        state.nodesById[action.payload.id] = action.payload;
        state.nodeIds.push(action.payload.id);
      },
      prepare() {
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
        }
        return { payload: newNode };
      }
    },
    updateNode: {
      reducer(state, action: PayloadAction<{id: string, updates: WorkflowNodeUpdates}>) {
        const nodeId = action.payload.id;
        const nodeUpdates = action.payload.updates;
        const node = state.nodesById[nodeId];
        if (!node) return;

        const { config, ...rest } = nodeUpdates;
        Object.assign(node, rest);

        if (config) {
          const { headers, ...configRest } = config;
          Object.assign(node.config, configRest);
          Object.assign(node.config.headers, headers);
        }
      },
      prepare(id: string, updates: WorkflowNodeUpdates) {
        return { payload: { id, updates }}
      }
    },
    deleteNode(state, action: PayloadAction<string>) {
      const nodeId = action.payload;
      if (!state.nodesById[nodeId]) return;
      
      delete state.nodesById[nodeId];
      state.nodeIds = state.nodeIds.filter(id => id !== nodeId);
      state.edges = state.edges.filter(edge => edge.source !== nodeId && edge.target !== nodeId);
    },
    addEdge: {
      reducer(state, action: PayloadAction<WorkflowEdge>) {
        const source = action.payload.source;
        const target = action.payload.target;
        if (!state.nodesById[source] || !state.nodesById[target] || source === target) return;

        const alreadyExist = state.edges.some(edge => edge.source === source && edge.target === target);
        if (alreadyExist) return;

        state.edges.push(action.payload);
      },
      prepare(source: string, target: string) {
        const newEdge = {
          id: crypto.randomUUID(),
          source,
          target
        };
        return { payload: newEdge };
      }
    },
    deleteEdge(state, action: PayloadAction<string>) {
      const edgeId = action.payload;
      const edgeExist = state.edges.some(edge => edge.id === edgeId);
      if (!edgeExist) return;

      state.edges = state.edges.filter(edge => edge.id !== edgeId);
    },
    importWorkflow(_state, action: PayloadAction<WorkflowState>) {
      return action.payload;
    }
  }
});

export const { addNode, updateNode, deleteNode, addEdge, deleteEdge, importWorkflow } = workflowSlice.actions;
export default workflowSlice.reducer;