import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { A4Page } from "./A4Page";

describe("A4Page", () => {
  it("renders children", () => {
    const { getByText } = render(
      <A4Page>
        <p>Hello Resume</p>
      </A4Page>,
    );
    expect(getByText("Hello Resume")).toBeTruthy();
  });

  it("has a4-page class", () => {
    const { container } = render(
      <A4Page>
        <div>Content</div>
      </A4Page>,
    );
    const page = container.firstChild as HTMLElement;
    expect(page.className).toContain("a4-page");
  });
});
