import { Link } from "react-router-dom";
import logo from "@/assets/logos/exegesis_bg_rm.webp";
import study from "@/assets/logos/hero-bg.webp";
import { APP_NAME } from "@/lib/branding";
import type { LoginPageModel } from "../types";

type LoginBrandedPanelProps = Pick<
  LoginPageModel,
  "taglineStart" | "taglineEnd" | "wordLabel" | "quote" | "attribution"
>;

export function LoginBrandedPanel({
  taglineStart,
  taglineEnd,
  wordLabel,
  quote,
  attribution,
}: LoginBrandedPanelProps) {
  return (
    <aside
      className="hidden w-[44%] shrink-0 flex-col bg-brand-dark bg-cover bg-[15%_center] px-[4vw] py-[6vh] text-white md:flex lg:w-1/2"
      style={{
        backgroundImage: `linear-gradient(180deg, #102945f5, #142f4cd9 32%, #10294533 62%, #091b30f7), url(${study})`,
      }}
    >
      <Link
        to="/"
        className="flex w-fit items-center gap-4 text-[clamp(19px,1.8vw,30px)] font-semibold tracking-tight"
      >
        <img
          src={logo}
          alt=""
          className="size-[64px] rounded-full bg-white object-contain p-2"
        />
        {APP_NAME}
      </Link>
      <h2 className="mt-[8vh] max-w-[18ch] text-balance text-[clamp(34px,4vw,72px)] font-bold leading-[1.14] tracking-tight">
        {taglineStart}
        <span className="text-[#ffcf78]">{wordLabel}</span>
        {taglineEnd}
      </h2>
      <figure className="mt-auto pt-24">
        <blockquote className="max-w-[36ch] text-balance font-serif text-[clamp(20px,1.75vw,30px)] italic leading-snug">
          &ldquo;{quote}&rdquo;
        </blockquote>
        <figcaption className="mt-5 flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.16em] text-[#ffcf78] before:h-px before:w-12 before:bg-current">
          {attribution}
        </figcaption>
      </figure>
    </aside>
  );
}
