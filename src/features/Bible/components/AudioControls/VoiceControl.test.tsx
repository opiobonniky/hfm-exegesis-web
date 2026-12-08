import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import type { TTSVoice } from "@/services/ttsService";
import { VoiceControl } from "./VoiceControl";

const locale = vi.hoisted(() => ({ lang: "en" }));
vi.mock("@/components/languages/languageProvider", () => ({
  useLanguage: () => locale,
}));

it("localizes the active label and picker without changing the selected voice", async () => {
  const voice: TTSVoice = { name: "George (British English, Male)", voiceId: "bm_george", source: "api" };
  const select = vi.fn();
  const props = { voices: [voice], selectedVoice: voice, onVoiceChange: select };
  const { rerender } = render(<VoiceControl {...props} />);
  expect(screen.getByRole("button", { name: "Select voice" })).toHaveTextContent(voice.name);

  locale.lang = "es";
  rerender(<VoiceControl {...props} />);
  const translated = "George (inglés británico, Masculina)";
  const trigger = screen.getByRole("button", { name: "Select voice" });
  expect(trigger).toHaveTextContent(translated);
  fireEvent.click(trigger);
  fireEvent.click(await screen.findByRole("button", { name: translated }));
  expect(select).toHaveBeenCalledWith(voice);
});
