import { useState, useEffect } from "react";
import App from "./App";
import CarDetailRoute from "./pages/CarDetailRoute";
import PrivacyPolicyModal from "./components/PrivacyPolicyModal";
import SnowfallOverlay from "./components/SnowfallOverlay";
import { FestiveProvider } from "./context/FestiveContext";
import { persistUtmParams } from "./components/calltouch";
import { flushDnmQueue } from "./utils/dnm";

export default function Root() {
  const [path, setPath] = useState(window.location.pathname);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);

  useEffect(() => {
    persistUtmParams();
    flushDnmQueue();
    // Scroll to top immediately when route changes
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [path]);

  useEffect(() => {
    const onOnline = () => {
      flushDnmQueue();
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, []);

  useEffect(() => {
    function onPopState() {
      setPath(window.location.pathname);
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }

    function onHashChange() {
      if (window.location.hash === "#privacy-policy") {
        setIsPrivacyModalOpen(true);
      }
    }

    function onOpenPrivacyModal() {
      setIsPrivacyModalOpen(true);
    }

    // Intercept clicks on any privacy policy links and track all tel: clicks in Yandex.Metrika
    function onGlobalClick(e: MouseEvent) {
      const target = (e.target as HTMLElement).closest("a");
      if (target) {
        const href = target.getAttribute("href") || "";
        if (href.includes("privacy-policy")) {
          e.preventDefault();
          setIsPrivacyModalOpen(true);
        } else if (href.startsWith("tel:")) {
          try {
            if (typeof window !== "undefined" && window.ym) {
              window.ym(108557355, "reachGoal", "zvonok");
            }
          } catch {
            // ignore analytics error
          }
        }
      }
    }

    window.addEventListener("popstate", onPopState);
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("open-privacy-modal", onOpenPrivacyModal);
    document.addEventListener("click", onGlobalClick);

    if (window.location.hash === "#privacy-policy") {
      setIsPrivacyModalOpen(true);
    }

    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("open-privacy-modal", onOpenPrivacyModal);
      document.removeEventListener("click", onGlobalClick);
    };
  }, []);

  const carMatch = path.match(/^\/car\/([^/]+)\/?$/);

  return (
    <FestiveProvider>
      {carMatch ? <CarDetailRoute vin={carMatch[1]} /> : <App />}
      <SnowfallOverlay />
      <PrivacyPolicyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => {
          setIsPrivacyModalOpen(false);
          if (window.location.hash === "#privacy-policy") {
            window.history.replaceState(null, "", window.location.pathname);
          }
        }}
      />
    </FestiveProvider>
  );
}
