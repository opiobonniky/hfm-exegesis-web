import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Globe, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { useLanguage } from "@/components/languages/languageProvider";
import type { Language } from "@/components/languages/type";
import { tt } from "@/components/languages/hardcodedTranslate";
import logoImage from "@/assets/logos/exegesis_bg_rm.webp";
import { APP_NAME } from "@/lib/branding";
import { LanguageSelector } from "../LanguageSelector";
import { NavMenuItem } from "../NavMenuItem";
import { MobileNavMenu } from "../MobileNavMenu";
import { landingCopy } from "../../utils";
import { useDesktopNavFit } from "../../hooks/useDesktopNavFit";
import { usePublicNav } from "../../hooks/usePublicNav";

export function NavBar({ solid = false }: { solid?: boolean }) {
  const { data, actions } = usePublicNav();
  const { scrolled, mobileMenuOpen, expandedMobileSection, menuItems, activeNavKey } = data;
  const { setMobileMenuOpen, setExpandedMobileSection, handleMenuClick } = actions;
  const { t, setLanguage, lang: currentLang, isLoading: langLoading } = useLanguage();
  const { rowRef, brandRef, menuRef, actionsRef, desktopFits } = useDesktopNavFit();
  const measuringClass = desktopFits ? "" : "fixed start-0 top-0 invisible pointer-events-none";
  const showSolid = solid || scrolled;

  useEffect(() => {
    if (desktopFits && mobileMenuOpen) setMobileMenuOpen(false);
  }, [desktopFits, mobileMenuOpen, setMobileMenuOpen]);

  return (
    <Sheet open={!desktopFits && mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
      <nav aria-label={tt("Main navigation")} className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${showSolid ? "bg-background/95 backdrop-blur-md border-b border-border shadow-sm" : "bg-transparent nav-hero"}`}>
        <div className="w-full px-[clamp(1rem,1.75vw,3rem)]">
          <div ref={rowRef} className={`flex items-center justify-between gap-[clamp(0.5rem,1vw,1rem)] transition-[height] duration-300 ${scrolled ? "h-[56px] md:h-14 lg:h-16" : "h-[64px] md:h-20 lg:h-24"}`}>
            <Link ref={brandRef} to="/" className="sm:ps-3 lg:ps-6 flex shrink-0 items-center transition-all duration-300">
              <div className={`rounded-xl flex items-center justify-center shrink-0 overflow-hidden transition-all duration-300 ${showSolid ? "size-[40px] md:size-14" : "size-[46px] max-md:bg-white max-md:p-1.5 md:size-20 lg:size-24"}`}>
                <img src={logoImage} alt={APP_NAME} className="w-full h-full object-contain" />
              </div>
              <span aria-hidden="true" className={`ms-2 font-black font-[family-name:var(--font-heading)] tracking-tighter whitespace-nowrap transition-all duration-300 ${showSolid ? "text-[clamp(11px,1.25vw,1.25rem)] text-primary" : "text-[clamp(11px,3.4vw,16px)] text-white md:opacity-0 pointer-events-none md:w-0 overflow-hidden"}`}>
                {APP_NAME.toUpperCase()}
              </span>
            </Link>

            <div ref={menuRef} aria-hidden={!desktopFits} className={`flex w-max shrink-0 items-center gap-[clamp(0.125rem,0.25vw,0.25rem)] mx-auto ${measuringClass}`}>
              {menuItems.map((item) => (
                <NavMenuItem
                  key={item.href ?? item.label}
                  item={item}
                  scrolled={showSolid}
                  onMenuClick={handleMenuClick}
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

            <div className={`${desktopFits ? "hidden" : "flex"} min-w-0 items-center gap-2 ms-auto`}>
              <Link to="/login" className={`flex min-h-[44px] min-w-0 items-center px-2 text-center text-[clamp(12px,3.5vw,15px)] font-semibold leading-tight [overflow-wrap:anywhere] ${showSolid ? "text-primary" : "text-white"}`}>
                {landingCopy(t, "signIn", tt("Sign In"))}
              </Link>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label={landingCopy(t, "menu", tt("Menu"))}
                  className={`grid size-[44px] shrink-0 place-items-center rounded-xl ${showSolid ? "text-primary bg-muted" : "text-white bg-white/10"}`}
                >
                  <Menu size={22} />
                </button>
              </SheetTrigger>
            </div>
          </div>
        </div>
      </nav>

      <MobileNavMenu
        setMobileMenuOpen={setMobileMenuOpen}
        expandedMobileSection={expandedMobileSection}
        setExpandedMobileSection={setExpandedMobileSection}
        menuItems={menuItems}
        onMenuClick={handleMenuClick}
        activeNavKey={activeNavKey}
        currentLang={currentLang}
        setLanguage={setLanguage}
        langLoading={langLoading}
      />
    </Sheet>
  );
}
