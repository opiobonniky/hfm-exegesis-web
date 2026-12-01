import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { FooterSection } from "@/features/Auth/components/landing/FooterSection";
import { NavBar } from "@/features/Auth/components/landing/NavBar";

export default function PublicLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="w-full overflow-x-hidden bg-background text-foreground">
      <NavBar solid />
      <div className="pt-14 sm:pt-16 lg:pt-20">
        <Outlet />
      </div>
      <FooterSection id="contact" />
    </div>
  );
}
