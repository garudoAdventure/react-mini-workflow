import type { ReactElement } from "react";
import { makeStore, type RootState } from "../store/store";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";

export function renderWithStore(
  ui: ReactElement,
  preloadedState?: Partial<RootState>
) {
  const store = makeStore(preloadedState);
  return {
    store,
    ...render(<Provider store={store}>{ui}</Provider>)
  };
}