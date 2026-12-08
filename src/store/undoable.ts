import { createAction, type Reducer, type UnknownAction } from "@reduxjs/toolkit";

export const undo = createAction("history/undo");
export const redo = createAction("history/redo");

export type HistoryState<T> = {
  past: T[];
  present: T;
  future: T[];
};

export function undoable<T>(reducer: Reducer<T, UnknownAction>) {
  const initialState: HistoryState<T> = {
    past: [],
    present: reducer(undefined, { type: "@@undoable/INIT" }),
    future: []
  };

  return function(
    state: HistoryState<T> = initialState,
    action: UnknownAction
  ): HistoryState<T> {
    if (undo.match(action)) {
      if (state.past.length === 0) {
        return state;
      }
      const prev = state.past[state.past.length - 1];
      return {
        past: state.past.slice(0, -1),
        present: prev,
        future: [state.present, ...state.future]
      };
    }

    if (redo.match(action)) {
      if (state.future.length === 0) {
        return state;
      }
      const next = state.future[0];
      return {
        past: [...state.past, state.present],
        present: next,
        future: state.future.slice(1)
      };
    }

    const newPresent = reducer(state.present, action);
    if (newPresent === state.present) return state;
    return {
      past: [...state.past, state.present],
      present: newPresent,
      future: []
    };
  }
}