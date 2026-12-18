import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import type { TTSVoice } from "@/services/ttsService";
import VoicePlayerBar from "@/components/VoicePlayerBar";
import en from "@/components/languages/en.json";
import { VoiceControl } from "./VoiceControl";

const locale = vi.hoisted(() => ({ lang: "en" }));
vi.mock("@/components/languages/languageProvider", () => ({
  useLanguage: () => ({ ...locale, t: en }),
}));

beforeAll(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
});
afterAll(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

it("localizes the active label and picker without changing the selected voice", async () => {
  locale.lang = "en";
  const voice: TTSVoice = { name: "George (British English, Male)", voiceId: "bm_george", source: "api" };
  const select = vi.fn();
  const props = { voices: [voice], selectedVoice: voice, onVoiceChange: select };
  const { rerender } = render(<VoiceControl {...props} />);
  expect(screen.getByRole("combobox", { name: "Select voice" })).toHaveTextContent(voice.name);

  locale.lang = "es";
  rerender(<VoiceControl {...props} />);
  const translated = "George (inglés británico, Masculina)";
  const trigger = screen.getByRole("combobox", { name: "Select voice" });
  expect(trigger).toHaveTextContent(translated);
  fireEvent.click(trigger);
  fireEvent.click(await screen.findByRole("option", { name: translated }));
  expect(select).not.toHaveBeenCalled();
  expect(trigger).toHaveTextContent(translated);
});

it("opens the playback bar picker and finds voices by their localized description", async () => {
  const voice: TTSVoice = { name: "George (British English, Male)", voiceId: "bm_george", source: "api" };
  const otherVoice: TTSVoice = { name: "Aria (American English, Female)", voiceId: "af_aria", source: "api" };
  const select = vi.fn();
  locale.lang = "es";
  const noop = () => {};
  render(<VoicePlayerBar
    currentItem={null} currentIndex={0} total={1} progress={0} isPaused={false}
    voiceMode="chapter" displayBook="John" displayChapter={1} canSkipBack={false} canSkipForward={false}
    repeatMode="none" speechRate={1} voices={[voice, otherVoice]} selectedVoice={voice} voice={1}
    onPauseResume={noop} onStop={noop} onSkipBack={noop} onSkipForward={noop} onToggleRepeat={noop}
    onSpeechRateChange={noop} onToggleMute={noop} onVoiceChange={select}
  />);
  fireEvent.click(screen.getByRole("combobox", { name: "Select voice" }));
  const picker = within(await screen.findByRole("dialog"));
  expect(picker.getByText("Aria (inglés estadounidense, Femenina)")).toBeInTheDocument();
  fireEvent.change(picker.getByPlaceholderText("Search voices…"), { target: { value: "estadounidense" } });
  expect(picker.queryByText("George (inglés británico, Masculina)")).not.toBeInTheDocument();
  fireEvent.click(picker.getByRole("option", { name: /Aria \(inglés estadounidense, Femenina\)/ }));
  expect(select).toHaveBeenCalledWith(otherVoice);
});
