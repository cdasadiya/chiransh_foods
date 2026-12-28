import { act, renderHook } from "@testing-library/react";
import { it, expect, vi } from "vitest";
import { useDelivery } from "./Delivery";

it("requires a replacement when a selected slot expires on an open page", () => {
  vi.useFakeTimers();
  try {
    const now = Date.parse("2028-03-01T08:59:59+05:30");
    vi.setSystemTime(now);
    const product = {
      availability: "available",
      slug: "new",
      serverTime: now,
      receivedAt: now,
    };
    const { result, unmount } = renderHook(() => useDelivery(product, 1));
    expect(result.current.selected.id).toBe("breakfast");
    act(() => vi.advanceTimersByTime(15000));
    expect(result.current.selected).toBeUndefined();
    expect(result.current.expired).toBe(true);
    act(() => result.current.select(result.current.earliest));
    expect(result.current.selected.id).toBe("morning");
    expect(result.current.expired).toBe(false);
    unmount();
  } finally {
    vi.useRealTimers();
  }
});

it("keeps a valid session on return to today and blocks offline ordering", () => {
  const product = {
    availability: "available",
    slug: "new",
    serverTime: Date.parse("2028-03-01T07:30:00+05:30"),
    receivedAt: Date.now(),
  };
  const { result, rerender } = renderHook((p) => useDelivery(p, 1), {
    initialProps: product,
  });
  act(() => result.current.select(result.current.days[1].available[1]));
  expect(result.current.day.index).toBe(1);
  act(() => result.current.select(result.current.days[0].available[1]));
  expect(result.current.day.index).toBe(0);
  expect(result.current.selected.id).toBe("morning");
  expect(result.current.earliest.id).toBe("breakfast");
  rerender({ ...product, serverTime: undefined });
  expect(result.current.selected).toBeUndefined();
});
