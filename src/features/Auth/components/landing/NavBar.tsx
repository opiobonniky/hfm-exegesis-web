import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Globe, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/languages/languageProvider";
import type { Language } from "@/components/languages/type";
import { tt } from "@/components/languages/hardcodedTranslate";
import logoImage from "@/assets/logos/exegesis_bg_rm.webp";
import { LanguageSelector } from "../LanguageSelector";
import { NavMenuItem } from "../NavMenuItem";
import { MobileNavMenu } from "../MobileNavMenu";
import { landingCopy } from "../../utils";
import type { LandingNavProps } from "../../types";
import { useDesktopNavFit } from '../../hooks/useDesktopNavFit';

export function NavBar({
  scrolled,
  mobileMenuOpen,
  setMobileMenuOpen,
  menuPanelRef,
  expandedMobileSection,
  setExpandedMobileSection,
  onMenuClick,
  menuItems,
  activeNavKey,
}: LandingNavProps) {
  const { t, setLanguage, lang: currentLang, isLoading: langLoading } = useLanguage();
  const { rowRef, brandRef, menuRef, actionsRef, desktopFits } = useDesktopNavFit();
  const measuringClass = desktopFits ? "" : "fixed start-0 top-0 invisible pointer-events-none";

  useEffect(() => {
    if (desktopFits && mobileMenuOpen) setMobileMenuOpen(false);
  }, [desktopFits, mobileMenuOpen, setMobileMenuOpen]);

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-background/95 backdrop-blur-md border-b border-border shadow-sm" : "bg-transparent nav-hero"}`}>
        <div className="w-full px-[clamp(1rem,1.75vw,3rem)]">
          <div ref={rowRef} className={`flex items-center justify-between gap-[clamp(0.5rem,1vw,1rem)] transition-[height] duration-300 ${scrolled ? "h-12 sm:h-14 lg:h-16" : "h-14 sm:h-16 lg:h-20"}`}>
            <Link ref={brandRef} to="/" className="flex shrink-0 items-center transition-all duration-300">
              <div className={`rounded-xl flex items-center justify-center shrink-0 overflow-hidden transition-all duration-300 ${scrolled ? "w-8 h-8 sm:w-10 sm:h-10" : "w-14 h-14 sm:w-16 sm:h-16 lg:w-20 lg:h-20"}`}>
                <img src={logoImage} alt={tt("Exegesis")} className="w-full h-full object-contain" />
              </div>
              <span className={`ms-2 font-black font-[family-name:var(--font-heading)] tracking-tighter whitespace-nowrap transition-all duration-300 ${scrolled ? "text-[clamp(0.75rem,1.25vw,1.25rem)] text-brand-primary" : "text-xs text-white opacity-0 pointer-events-none w-0 overflow-hidden"}`}>
                {landingCopy(t, "siteTitle", tt("EXEGESIS PROJECT"))}
              </span>
            </Link>

            <div ref={menuRef} aria-hidden={!desktopFits} className={`flex w-max shrink-0 items-center gap-[clamp(0.125rem,0.25vw,0.25rem)] mx-auto ${measuringClass}`}>
              {menuItems.map((item) => (
                <NavMenuItem
                  key={item.href ?? item.label}
                  item={item}
                  scrolled={scrolled}
                  onMenuClick={onMenuClick}
                  active={item.subItems ? item.subItems.some((sub) => sub.href === activeNavKey) : Boolean(item.href) && item.href === activeNavKey}
                />
              ))}
            </div>

            <div ref={actionsRef} aria-hidden={!desktopFits} className={`flex w-max shrink-0 items-center gap-[clamp(0.375rem,1vw,1rem)] ${measuringClass}`}>
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-muted border border-border nav-lang-selector">
                <Globe className="w-3 h-3 text-muted-foreground globe-icon" />
                <LanguageSelector
                  value={currentLang}
                  onChange={(value) => setLanguage(value as Language)}
                  disabled={langLoading}
                  className="h-6 text-[10px] border-0 bg-transparent shadow-none p-0 gap-1 text-muted-foreground hover:text-foreground focus:ring-0 [&>svg]:hidden"
                />
              </div>
                <Button asChild variant="ghost" className="bg-brand-primary text-white hover:bg-brand-primary-dark font-black px-4 py-4 2xl:px-6 2xl:py-5 rounded-2xl shadow-xl shadow-brand-primary/20 uppercase tracking-wider 2xl:tracking-widest text-[10px] 2xl:text-xs nav-signin">
                  <Link to="/login">{landingCopy(t, "signIn", tt("Sign In"))}</Link>
                </Button>
            </div>

            <div className={`${desktopFits ? "hidden" : "flex"} shrink-0 items-center gap-2 ms-auto`}>
              <Link to="/register" className="hidden sm:block">
                <Button className="bg-brand-primary text-white hover:bg-brand-primary-dark font-black px-5 py-4 rounded-xl uppercase tracking-widest text-[10px]">
                  {landingCopy(t, "getStartedBtn", tt("Get Started"))}
                </Button>
              </Link>
              <button
                type="button"
                aria-label={landingCopy(t, "menu", tt("Menu"))}
                className={`rounded-xl transition-all duration-300 ${scrolled ? "p-1.5 text-brand-primary hover:bg-muted" : "p-2 text-white hover:bg-white/10"}`}
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu className={`transition-all duration-300 ${scrolled ? "w-5 h-5" : "w-6 h-6"}`} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <MobileNavMenu
        mobileMenuOpen={!desktopFits && mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        menuPanelRef={menuPanelRef}
        expandedMobileSection={expandedMobileSection}
        setExpandedMobileSection={setExpandedMobileSection}
        menuItems={menuItems}
        onMenuClick={onMenuClick}
        activeNavKey={activeNavKey}
        currentLang={currentLang}
        setLanguage={setLanguage}
        langLoading={langLoading}
      />
    </>
  );
}
