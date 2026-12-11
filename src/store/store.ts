import { configureStore } from "@reduxjs/toolkit";
import workflowReducer from "./workflowSlice";
import { undoable } from "./undoable";
import { loadWorkflow, saveWorkflow } from "./persistence";

export const store = configureStore({
  reducer: { workflow: undoable(workflowReducer) },
  preloadedState: {
    workflow: {
      past: [],
      present: loadWorkflow(),
      future: []
    }
  }
});

let lastSaved = store.getState().workflow.present;

store.subscribe(() => {
  const present = store.getState().workflow.present;
  if (present === lastSaved) return;

  lastSaved = present;
  saveWorkflow(lastSaved);
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;