import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SupportRealtimeProvider, useSupportRealtime } from "./SupportRealtimeContext";

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ isAuthenticated: false, userInfo: null }),
}));

function Probe() {
  const { connected, userUnreadCount, adminUnreadCount, supportRevision, subscribe } = useSupportRealtime();
  const unsubscribe = subscribe(() => {});
  return (
    <output data-testid="support-realtime">
      {JSON.stringify({
        connected,
        userUnreadCount,
        adminUnreadCount,
        supportRevision,
        unsubscribe: typeof unsubscribe,
      })}
    </output>
  );
}

describe("SupportRealtimeContext", () => {
  it("renders a safe offline fallback outside the provider", () => {
    render(<Probe />);
    expect(JSON.parse(screen.getByTestId("support-realtime").textContent ?? "{}")).toEqual({
      connected: false,
      userUnreadCount: 0,
      adminUnreadCount: 0,
      supportRevision: 0,
      unsubscribe: "function",
    });
  });

  it("provides support state inside the provider", () => {
    render(
      <SupportRealtimeProvider>
        <Probe />
      </SupportRealtimeProvider>,
    );
    expect(JSON.parse(screen.getByTestId("support-realtime").textContent ?? "{}")).toEqual({
      connected: false,
      userUnreadCount: 0,
      adminUnreadCount: 0,
      supportRevision: 0,
      unsubscribe: "function",
    });
  });
});
