import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { expect, it } from "vitest";
import { useRouteData } from "@/hooks/useRouteData";
import { LegacyPath, legacyPaths, RouteState } from "./RouteState";

function Page() {
  const { pathname, search } = useLocation();
  const fields = useRouteData();
  const navigate = useNavigate();
  return <>
    <output>{pathname}{search}</output>
    <pre>{JSON.stringify(Object.fromEntries(fields))}</pre>
    <button onClick={() => navigate("/journal/view", { state: { entryId: 27 } })}>Next</button>
    <button onClick={() => navigate(-1)}>Back</button>
  </>;
}

function visit(url: string) {
  render(<MemoryRouter initialEntries={[url]}>
    <Routes>
      {Object.entries(legacyPaths).map(([path, to]) => (
        <Route key={path} path={path} element={<LegacyPath to={to} />} />
      ))}
      <Route element={<RouteState />}>
        {["/journal", "/journal/view", "/journal/new", "/daily-reading", "/bible-study", "/admin/users/detail"].map(path =>
          <Route key={path} path={path} element={<Page />} />)}
      </Route>
    </Routes>
  </MemoryRouter>);
}

it("replaces a journal bookmark and keeps each selection in its own history entry", () => {
  visit("/journal/view/26");
  expect(screen.getByRole("status").textContent).toBe("/journal/view");
  expect(screen.getByText('{"entryId":"26"}')).toBeInTheDocument();
  fireEvent.click(screen.getByText("Next"));
  expect(screen.getByRole("status").textContent).toBe("/journal/view");
  expect(screen.getByText('{"entryId":"27"}')).toBeInTheDocument();
  fireEvent.click(screen.getByText("Back"));
  expect(screen.getByText('{"entryId":"26"}')).toBeInTheDocument();
});

it.each([
  ["/journal/view", "/journal", {}],
  ["/journal/new?reflection=My%20thoughts", "/journal/new", { reflection: "My thoughts" }],
  ["/daily-reading/p3/4", "/daily-reading", { planId: "p3", day: "4" }],
  ["/admin/users/52", "/admin/users/detail", { userId: "52" }],
  ["/bible-study/1%20John/2/3", "/bible-study", { book: "1 John", chapter: "2", verseStart: "3" }],
] as const)("normalizes %s before rendering", (url, path, data) => {
  visit(url);
  expect(screen.getByRole("status").textContent).toBe(path);
  expect(screen.getByText(JSON.stringify(data))).toBeInTheDocument();
});
