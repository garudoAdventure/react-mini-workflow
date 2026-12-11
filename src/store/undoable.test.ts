import { describe, expect, it } from "vitest";
import workflowReducer, { addNode, deleteEdge, importWorkflow } from "./workflowSlice";
import { initWorkFlow } from "./initialWorkflow";
import { redo, undo, undoable } from "./undoable";

const reducer = undoable(workflowReducer);
const initialState = {past: [], present: initWorkFlow, future: []};

describe('Undoable', () => {
  it('should undo adding a node', () => {
    let state = reducer(initialState, addNode());

    expect(state.present.nodeIds).toHaveLength(initWorkFlow.nodeIds.length + 1);

    state = reducer(state, undo());

    expect(state.present.nodeIds).toHaveLength(initWorkFlow.nodeIds.length);
    expect(state.past).toHaveLength(0);
    expect(state.future).toHaveLength(1);
  });

  it('should not undo when there is no history', () => {
    const state = reducer(initialState, undo());

    expect(state).toBe(initialState);
  });

  it('should redo an undone action', () => {
    const state = reducer(initialState, addNode());
    let nextState = reducer(state, undo());
    
    expect(nextState.present.nodeIds).toHaveLength(initialState.present.nodeIds.length);

    nextState = reducer(nextState, redo());

    expect(nextState.present.nodeIds).toHaveLength(state.present.nodeIds.length);
    expect(nextState.past).not.toHaveLength(0);
    expect(nextState.future).toHaveLength(0);
  });

  it('should support multiple undo and redo operations', () => {
    let state = reducer(initialState, addNode());
    state = reducer(state, addNode());

    expect(state.present.nodeIds).toHaveLength(initialState.present.nodeIds.length + 2);
    
    state = reducer(state, undo());
    state = reducer(state, undo());

    expect(state.present.nodeIds).toHaveLength(initialState.present.nodeIds.length);
    expect(state.past).toHaveLength(0);
    expect(state.future).toHaveLength(2);

    state = reducer(state, redo());
    state = reducer(state, redo());

    expect(state.present.nodeIds).toHaveLength(initialState.present.nodeIds.length + 2);
    expect(state.past).toHaveLength(2);
    expect(state.future).toHaveLength(0);
  });

  it('should clear future history after new action', () => {
    let state = reducer(initialState, addNode());
    state = reducer(state, addNode());

    state = reducer(state, undo());
    
    expect(state.future).toHaveLength(1);

    state = reducer(state, addNode());

    expect(state.future).toHaveLength(0);
  });

  it('should not add history when uncomplete event', () => {
    const state = reducer(initialState, deleteEdge('non-existing-id'));
    expect(state).toBe(initialState);
  });

  it('should undo imported workflow', () => {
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

    let state = reducer(initialState, importWorkflow(importedWorkflow));

    expect(state.present.nodeIds).toEqual(['imported']);

    state = reducer(state, undo());

    expect(state.present).toBe(initWorkFlow);
  });

  it('should redo imported workflow', () => {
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

    let state = reducer(initialState, importWorkflow(importedWorkflow));
    state = reducer(state, undo());

    expect(state.present).toBe(initWorkFlow);

    state = reducer(state, redo());

    expect(state.present.nodeIds).toEqual(['imported']);
    expect(state.present.nodesById['imported'].name).toBe('Imported Node');
    expect(state.past).toHaveLength(1);
    expect(state.future).toHaveLength(0);
  });
});