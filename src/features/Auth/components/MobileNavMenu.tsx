import { Link } from "react-router-dom";
import { ChevronDown, ChevronRight, Globe } from "lucide-react";
import { SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useLanguage } from "@/components/languages/languageProvider";
import { tt } from "@/components/languages/hardcodedTranslate";
import type { Language } from "@/components/languages/type";
import { APP_NAME } from "@/lib/branding";
import logo from "@/assets/logos/exegesis_bg_rm.webp";
import { LanguageSelector } from "./LanguageSelector";
import { landingCopy } from "../utils";
import type { MobileNavMenuProps } from "../types";

export function MobileNavMenu({
  setMobileMenuOpen, expandedMobileSection, setExpandedMobileSection,
  menuItems, onMenuClick, currentLang, setLanguage, langLoading, activeNavKey,
}: MobileNavMenuProps) {
  const { t, isRtl } = useLanguage();
  const close = () => setMobileMenuOpen(false);

  return (
    <SheetContent
      side={isRtl ? "left" : "right"}
      dir={isRtl ? "rtl" : "ltr"}
      aria-describedby={undefined}
      overlayClassName="bg-slate-950/50 backdrop-blur-sm"
      closeClassName="top-[13px] right-4 rtl:right-auto rtl:left-4 grid size-[44px] place-items-center rounded-xl bg-white/10 text-white opacity-100 [&>svg]:size-[20px]"
      className="w-[88vw] max-w-[370px] border-none bg-card p-0 sm:max-w-[370px] data-[state=open]:duration-200 motion-reduce:animate-none"
    >
      <nav aria-label={tt("Mobile menu")} className="flex h-full flex-col text-[clamp(14px,3.8vw,16px)]">
        <div className="flex min-h-[70px] shrink-0 items-center gap-3 bg-brand-primary-dark ps-5 pe-[62px] text-white">
          <img src={logo} alt="" className="size-[42px] rounded-xl bg-white object-contain p-1.5" />
          <SheetTitle className="text-[clamp(16px,4.6vw,20px)] text-white">{APP_NAME}</SheetTitle>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
          {menuItems.map(({ label, icon: Icon, href, subItems }) => {
            const expanded = expandedMobileSection === label;
            const active = subItems ? subItems.some(sub => sub.href === activeNavKey) : href === activeNavKey;
            return (
              <div key={href ?? label}>
                <button
                  type="button"
                  aria-current={!subItems && active ? "page" : undefined}
                  aria-expanded={subItems ? expanded : undefined}
                  onClick={() => subItems ? setExpandedMobileSection(expanded ? null : label) : onMenuClick(href)}
                  className={`flex min-h-[clamp(46px,6.3svh,56px)] w-full items-center gap-4 rounded-xl px-4 py-2 text-start font-semibold ${
                    active ? "bg-primary/10 text-primary" : "hover:bg-muted"
                  }`}
                >
                  <Icon size={19} className="shrink-0 text-primary" />
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{label}</span>
                  {subItems ? (
                    <ChevronDown size={17} className={`shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`} />
                  ) : (
                    <ChevronRight size={16} className="shrink-0 text-muted-foreground rtl:rotate-180" />
                  )}
                </button>
                {subItems && expanded && (
                  <div className="ms-[21px] border-s-2 ps-3">
                    {subItems.map(sub => (
                      <button key={sub.href} type="button"
                        aria-current={sub.href === activeNavKey ? "page" : undefined}
                        onClick={() => onMenuClick(sub.href)}
                        className="block min-h-[44px] w-full rounded-lg px-3 text-start text-[0.95em] font-medium hover:bg-muted aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary">
                        {sub.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          <div className="mt-4 flex items-center gap-3 rounded-xl border px-4">
            <Globe size={18} className="shrink-0 text-primary" />
            <LanguageSelector value={currentLang} disabled={langLoading}
              onChange={value => setLanguage(value as Language)}
              className="h-[46px] min-w-0 flex-1 border-0 bg-transparent px-0 text-[14px] shadow-none" />
          </div>
        </div>
        <div className="grid shrink-0 gap-3 border-t p-5 pb-[max(20px,env(safe-area-inset-bottom))] text-center font-semibold">
          <Link to="/register" onClick={close} className="grid min-h-[46px] place-items-center rounded-xl bg-primary text-primary-foreground">
            {landingCopy(t, "getStartedBtn", tt("Get Started"))}
          </Link>
          <Link to="/login" onClick={close} className="grid min-h-[44px] place-items-center rounded-xl border text-primary hover:bg-muted">
            {landingCopy(t, "signIn", tt("Sign In"))}
          </Link>
        </div>
      </nav>
    </SheetContent>
  );
}
