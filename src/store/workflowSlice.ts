import { createSlice } from "@reduxjs/toolkit";
import type { WorkflowState } from "../contexts/WorkflowContext";
import { initWorkFlow } from "./initialWorkflow";

const initialState: WorkflowState = initWorkFlow;

const workflowSlice = createSlice({
  name: 'workflow',
  initialState,
  reducers: {

  }
});

export default workflowSlice.reducer;