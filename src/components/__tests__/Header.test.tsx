import { describe, it, expect } from "vitest";
import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { store } from "@/store";
import Header from "../Header";

describe("Header", () => {
  it("renders the application title", () => {
    render(
      <Provider store={store}>
        <Header />
      </Provider>
    );

    expect(screen.getByText("PokéExplorer")).toBeInTheDocument();
  });

  it("renders the search input", () => {
    render(
      <Provider store={store}>
        <Header />
      </Provider>
    );

    expect(screen.getByPlaceholderText("Search Pokemon by name...")).toBeInTheDocument();
  });

  it("renders the subtitle", () => {
    render(
      <Provider store={store}>
        <Header />
      </Provider>
    );

    expect(screen.getByText("Discover & Compare Pokemon")).toBeInTheDocument();
  });
});
