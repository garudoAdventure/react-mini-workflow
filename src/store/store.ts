import { combineReducers, configureStore } from "@reduxjs/toolkit";
import workflowReducer from "./workflowSlice";
import { undoable } from "./undoable";
import { loadWorkflow, saveWorkflow } from "./persistence";

const rootReducer = combineReducers({
  workflow: undoable(workflowReducer),
});

export type RootState = ReturnType<typeof rootReducer>;

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];

export const store = makeStore({
  workflow: {
    past: [],
    present: loadWorkflow(),
    future: []
  }
});

let lastSaved = store.getState().workflow.present;

store.subscribe(() => {
  const present = store.getState().workflow.present;
  if (present === lastSaved) return;

  lastSaved = present;
  saveWorkflow(lastSaved);
});