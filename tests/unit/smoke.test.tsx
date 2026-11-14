import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/button";

describe("unit test harness", () => {
  it("renders a component with the @ alias", () => {
    render(<Button>Book a trial</Button>);
    expect(screen.getByRole("button", { name: "Book a trial" })).toBeInTheDocument();
  });
});
