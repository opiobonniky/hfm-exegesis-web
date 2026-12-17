import { expect, it, vi } from "vitest";
import { sendPostRequest } from "@/services/api";
import { getVerseExplanation } from "./verseExplanation";

vi.mock("@/services/api", () => ({ sendPostRequest: vi.fn() }));

it("keeps NKJV separate from the canonical study when switching editions", async () => {
  const post = vi.mocked(sendPostRequest);
  const data = { bibleVersion: "NKJV", explanation: "God named the firmament Heaven." };
  post.mockResolvedValueOnce({ success: true, returnCode: 200, returnMessage: "", returnData: data });
  expect(await getVerseExplanation("Genesis", 1, 8, "en", "NKJV")).toEqual(data);
  expect(post.mock.calls[0][2]).toMatchObject({ bibleVersion: "NKJV", verseNumber: 8 });
  const canonical = { success: true, returnCode: 200, returnMessage: "", returnData: { bibleVersion: "Berean" } };
  post.mockResolvedValue(canonical);
  expect(await getVerseExplanation("Genesis", 1, 8, "en", "NKJV")).toBeNull();
  expect(await getVerseExplanation("Genesis", 1, 8, "en", "Berean")).toEqual(canonical.returnData);
  expect(post.mock.calls[2][2]).toMatchObject({ bibleVersion: "Berean" });
});
