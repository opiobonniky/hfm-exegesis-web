import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useVerseExplanationList } from "./useVerseExplanationList";

const mocks = vi.hoisted(() => ({ request: vi.fn(), navigate: vi.fn(), toast: vi.fn(), state: null as any, key: "list-entry" }));
vi.mock("@/features/Admin/services/adminApi", () => ({ adminApi: { request: mocks.request } }));
vi.mock("react-router-dom", () => ({
  useNavigate: () => mocks.navigate,
  useLocation: () => ({ state: mocks.state, key: mocks.key }),
}));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: mocks.toast }) }));
vi.mock("@/components/languages/hardcodedTranslate", () => ({ tt: (text: string) => text }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.state = null;
  mocks.key = "list-entry";
  mocks.request.mockResolvedValue({
    returnCode: 200,
    returnData: { explanations: [], totalCount: 0, totalPages: 0 },
  });
});
afterEach(cleanup);

it("defaults to the reader edition and resets dependent verse choices without changing the reader", async () => {
  localStorage.setItem("active_bible_edition", "BSB");
  try {
    const { result } = renderHook(useVerseExplanationList);
    await waitFor(() => expect(result.current.data.loading).toBe(false));
    expect(mocks.request.mock.calls[0][2].bibleVersion).toBe("Berean");
    act(() => result.current.actions.setBookName("1 Kings"));
    act(() => result.current.actions.setChapter("22"));
    act(() => result.current.actions.setVerseNumber("52"));
    expect(mocks.request).toHaveBeenLastCalledWith("bible", "get-admin-verses-explanations",
      expect.objectContaining({ bookName: "1 Kings", chapter: "22", verseNumber: "52", page: 1 }));
    act(() => result.current.actions.setChapter("1"));
    expect(result.current.data.verseNumber).toBe("");
    act(() => result.current.actions.setBibleVersion("KJV"));
    expect(mocks.request.mock.lastCall?.[2].bibleVersion).toBe("KJV");
    act(() => result.current.actions.setBibleVersion(""));
    expect(mocks.request.mock.lastCall?.[2].bibleVersion).toBeUndefined();
    act(() => result.current.actions.clearFilters());
    await waitFor(() => expect(result.current.data.loading).toBe(false));
    expect(result.current.data.bibleVersion).toBe("Berean");
    expect(localStorage.getItem("active_bible_edition")).toBe("BSB");
  } finally {
    localStorage.removeItem("active_bible_edition");
  }
});

it("sends book, chapter and author filters and resets to the first page", async () => {
  const { result } = renderHook(useVerseExplanationList);
  await waitFor(() => expect(result.current.data.loading).toBe(false));

  act(() => result.current.actions.setBookName("John"));
  await waitFor(() =>
    expect(mocks.request).toHaveBeenLastCalledWith(
      "bible",
      "get-admin-verses-explanations",
      expect.objectContaining({ page: 1, bookName: "John" }),
    ),
  );

  act(() => result.current.actions.setChapter("3"));
  await waitFor(() =>
    expect(mocks.request).toHaveBeenLastCalledWith(
      "bible",
      "get-admin-verses-explanations",
      expect.objectContaining({ page: 1, bookName: "John", chapter: "3" }),
    ),
  );

  act(() => result.current.actions.setCreatorName("John"));
  await waitFor(() =>
    expect(mocks.request).toHaveBeenLastCalledWith(
      "bible",
      "get-admin-verses-explanations",
      expect.objectContaining({
        page: 1,
        bookName: "John",
        chapter: "3",
        creatorName: "John",
      }),
    ),
  );

  act(() => result.current.actions.clearFilters());
  await waitFor(() =>
    expect(mocks.request).toHaveBeenLastCalledWith(
      "bible",
      "get-admin-verses-explanations",
      expect.not.objectContaining({ bookName: expect.anything(), chapter: expect.anything(), creatorName: expect.anything() }),
    ),
  );
});

it("includes the debounced text search alongside the filters", async () => {
  const { result } = renderHook(useVerseExplanationList);
  act(() => result.current.actions.setSearch("John"));
  await waitFor(() =>
    expect(mocks.request).toHaveBeenLastCalledWith(
      "bible",
      "get-admin-verses-explanations",
      expect.objectContaining({ search: "John" }),
    ),
  );
});

it("replaces source previews once translations are ready without reloading the list", async () => {
  vi.useFakeTimers();
  try {
    const response = (explanation: string, previewPending: boolean) => ({
      returnCode: 200,
      returnData: {
        explanations: [{ id: 1, preview: { explanation } }],
        totalCount: 1, totalPages: 1, listRevision: "same-list", previewPending,
      },
    });
    mocks.request
      .mockResolvedValueOnce(response("Source excerpt", true))
      .mockResolvedValueOnce(response("Extrait traduit", false));
    const { result } = renderHook(useVerseExplanationList);
    await act(async () => {});
    expect(result.current.data.data.items[0].preview?.explanation).toBe("Source excerpt");
    expect(result.current.data.loading).toBe(false);

    await act(async () => { await vi.advanceTimersByTimeAsync(2500); });
    expect(result.current.data.data.items[0].preview?.explanation).toBe("Extrait traduit");
    expect(result.current.data.data.totalCount).toBe(1);
    expect(mocks.request).toHaveBeenCalledTimes(2);
  } finally {
    vi.useRealTimers();
  }
});

it("appends 42 rows at a time, ignores repeated load triggers, and stops at the last page", async () => {
  mocks.request.mockImplementation(async (_route, _action, { page, pageSize }) => ({
    returnCode: 200,
    returnData: {
      explanations: Array.from({ length: pageSize }, (_, i) => ({ id: (page - 1) * pageSize + i + 1 })),
      totalCount: 84, totalPages: 2,
    },
  }));
  const { result } = renderHook(useVerseExplanationList);
  await waitFor(() => expect(result.current.data.data.items).toHaveLength(42));
  expect(mocks.request).toHaveBeenCalledTimes(1);
  act(() => {
    result.current.actions.loadMore();
    result.current.actions.loadMore();
  });
  await waitFor(() => expect(result.current.data.data.page).toBe(2));
  expect(mocks.request).toHaveBeenLastCalledWith(
    "bible", "get-admin-verses-explanations", expect.objectContaining({ page: 2, pageSize: 42 }),
  );
  expect(result.current.data.data.items.map(item => item.id)).toEqual(Array.from({ length: 84 }, (_, index) => index + 1));
  expect(result.current.data.hasMore).toBe(false);
  act(() => result.current.actions.loadMore());
  expect(mocks.request).toHaveBeenCalledTimes(2);
});

it("replaces the accumulated rows when a filter changes during a next-page request", async () => {
  const response = (id: number) => ({ returnCode: 200, returnData: {
    explanations: [{ id }], totalCount: 18, totalPages: 2,
  } });
  let resolveNext: (value: ReturnType<typeof response>) => void;
  const pending = new Promise<ReturnType<typeof response>>(resolve => { resolveNext = resolve; });
  mocks.request
    .mockResolvedValueOnce(response(1))
    .mockReturnValueOnce(pending)
    .mockResolvedValueOnce(response(99));
  const { result } = renderHook(useVerseExplanationList);
  await waitFor(() => expect(result.current.data.data.items.map(item => item.id)).toEqual([1]));
  act(() => result.current.actions.loadMore());
  await waitFor(() => expect(mocks.request).toHaveBeenCalledTimes(2));
  act(() => result.current.actions.setBookName("John"));
  await waitFor(() => expect(result.current.data.data.items.map(item => item.id)).toEqual([99]));
  await act(async () => { resolveNext(response(10)); });
  expect(result.current.data.data.items.map(item => item.id)).toEqual([99]);
});

it.each([
  { firstRevision: "before", nextRevision: "after", totalCount: 18 },
  { firstRevision: undefined, nextRevision: undefined, totalCount: 19 },
])("keeps the current cards when snapshots differ until an explicit refresh (%j)", async ({ firstRevision, nextRevision, totalCount }) => {
  const response = (ids: number[], count: number, listRevision?: string) => ({
    returnCode: 200,
    returnData: { explanations: ids.map(id => ({ id })), totalCount: count, totalPages: 2, listRevision },
  });
  mocks.request
    .mockResolvedValueOnce(response([1, 2], 18, firstRevision))
    .mockResolvedValueOnce(response([2, 3], totalCount, nextRevision))
    .mockResolvedValueOnce(response([4, 1], totalCount, nextRevision))
    .mockResolvedValueOnce(response([2, 3], totalCount, nextRevision));
  const { result } = renderHook(useVerseExplanationList);
  await waitFor(() => expect(result.current.data.data.items.map(item => item.id)).toEqual([1, 2]));
  act(() => result.current.actions.loadMore());
  await waitFor(() => expect(result.current.data.loadError).toBe("list-changed"));
  expect(result.current.data.data.items.map(item => item.id)).toEqual([1, 2]);
  expect(mocks.request.mock.calls.map(([, , body]) => body.page)).toEqual([1, 2]);
  act(() => result.current.actions.retry());
  await waitFor(() => expect(result.current.data.data.items.map(item => item.id)).toEqual([4, 1]));
  expect(mocks.request.mock.calls.map(([, , body]) => body.page)).toEqual([1, 2, 1]);
  act(() => result.current.actions.loadMore());
  await waitFor(() => expect(result.current.data.data.items.map(item => item.id)).toEqual([4, 1, 2, 3]));
  expect(result.current.data.hasMore).toBe(false);
});

it("does not automatically reload or request more data after a snapshot mismatch", async () => {
  mocks.request.mockImplementation(async (_route, _action, { page }) => ({
    returnCode: 200,
    returnData: {
      explanations: [{ id: page }],
      totalCount: 18,
      totalPages: 2,
      listRevision: `page-${page}`,
    },
  }));
  const { result } = renderHook(useVerseExplanationList);
  await waitFor(() => expect(result.current.data.loading).toBe(false));

  act(() => result.current.actions.loadMore());
  await waitFor(() => expect(result.current.data.loadError).toBe("list-changed"));

  act(() => result.current.actions.loadMore());
  expect(mocks.request.mock.calls.map(([, , body]) => body.page)).toEqual([1, 2]);
  expect(result.current.data.data.items.map(item => item.id)).toEqual([1]);

  act(() => result.current.actions.retry());
  await waitFor(() => expect(result.current.data.loadError).toBeNull());
  expect(mocks.request.mock.calls.at(-1)?.[2].page).toBe(1);
});

it("keeps appending with a cursor after the server count and revision change", async () => {
  mocks.request
    .mockResolvedValueOnce({ returnCode: 200, returnData: {
      explanations: [{ id: 1 }], totalCount: 2, totalPages: 1, listRevision: "before", nextCursor: "page-two",
    } })
    .mockResolvedValueOnce({ returnCode: 200, returnData: {
      explanations: [{ id: 1 }, { id: 2 }], totalCount: 3, totalPages: 1, listRevision: "after", nextCursor: null,
    } });
  const { result } = renderHook(useVerseExplanationList);
  await waitFor(() => expect(result.current.data.hasMore).toBe(true));
  act(() => result.current.actions.loadMore());
  await waitFor(() => expect(result.current.data.data.items.map(item => item.id)).toEqual([1, 2]));
  expect(mocks.request.mock.calls[1][2]).toMatchObject({ cursorPagination: true, cursor: "page-two" });
  expect(result.current.data.loadError).toBeNull();
  expect(result.current.data.hasMore).toBe(false);
});

it("opens the detail by id and index in router state, not in the URL", async () => {
  const { result } = renderHook(useVerseExplanationList);
  await waitFor(() => expect(result.current.data.loading).toBe(false));

  act(() =>
    result.current.actions.viewItem(
      { id: 7, bookName: "Ecclesiastes", chapter: 3, verseNumber: 11 } as any,
      4,
    ),
  );
  expect(mocks.navigate).toHaveBeenCalledWith("/admin/verse-explanations/detail", {
    state: {
      id: 7,
      bookName: "Ecclesiastes",
      chapter: 3,
      verseNumber: 11,
      verseEnd: null,
      index: 4,
    },
  });

  act(() =>
    result.current.actions.editItem({
      id: 7,
      bookName: "Ecclesiastes",
      chapter: 3,
      verseNumber: 11,
    } as any),
  );
  expect(mocks.navigate).toHaveBeenCalledWith("/admin/add-verse-explanation", {
    state: { explanationId: 7 },
  });
});

it("exposes the row to restore when returning from a detail page", async () => {
  mocks.state = { restoreId: 7, restoreIndex: 4 };
  const { result } = renderHook(useVerseExplanationList);
  await waitFor(() => expect(result.current.data.loading).toBe(false));

  expect(result.current.data.restoreId).toBe(7);
  expect(result.current.data.restoreIndex).toBe(4);
});

it("restores the loaded pages and active filters for the same browser history entry", async () => {
  localStorage.setItem("auth_token", "restore-list-admin");
  mocks.key = "restorable-entry";
  mocks.request.mockImplementation(async (_route, action, { page, bookName }) => {
    if (action !== "get-admin-verses-explanations") return { returnCode: 404 };
    return {
      returnCode: 200,
      returnData: {
        explanations: bookName ? [{ id: page, bookName, chapter: 1, verseNumber: page, explanation: "Saved preview" }] : [],
        totalCount: 18,
        totalPages: 2,
        listRevision: "before",
      },
    };
  });
  try {
    const first = renderHook(useVerseExplanationList);
    act(() => first.result.current.actions.setBookName("Ruth"));
    await waitFor(() => expect(first.result.current.data.data.items).toHaveLength(1));
    act(() => first.result.current.actions.loadMore());
    await waitFor(() => expect(first.result.current.data.data.items).toHaveLength(2));
    act(() => first.result.current.actions.viewItem(first.result.current.data.data.items[1], 1));
    expect(mocks.navigate).toHaveBeenLastCalledWith("/admin/verse-explanations/detail", {
      state: expect.objectContaining({ previewText: "Saved preview", returnToList: true }),
    });
    first.unmount();
    const listRequests = () => mocks.request.mock.calls.filter(([, action]) => action === "get-admin-verses-explanations");
    const count = listRequests().length;
    const restored = renderHook(useVerseExplanationList);
    expect(restored.result.current.data).toMatchObject({
      loading: false, bookName: "Ruth", page: 2, restoreScrollTop: 0,
    });
    expect(restored.result.current.data.data.items.map(({ id }) => id)).toEqual([1, 2]);
    expect(listRequests()).toHaveLength(count);
  } finally {
    localStorage.removeItem("auth_token");
  }
});
