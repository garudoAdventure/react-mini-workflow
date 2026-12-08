import { configureStore } from "@reduxjs/toolkit";
import workflowReducer from "./workflowSlice";
import { undoable } from "./undoable";

export const store = configureStore({reducer: { workflow: undoable(workflowReducer) }});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;