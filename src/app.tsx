import {
  useEffect,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/lora/latin-400.css";
import "@fontsource/lora/latin-400-italic.css";
import "./styles/base.css";
import "./styles/navigation.css";
import "./styles/buyer.css";
import "./styles/workspace.css";
import "./styles/motion.css";
import {
  db,
  dialog,
  home,
  notice,
  refresh,
  reloadRecords,
  show,
  subscribe,
  toast,
  version,
} from "./store";
import { Modal } from "./common";
import { Header, Footer } from "./navigation";
import { Buyer, returnPosition } from "./buyer";
import { Workspace } from "./workspace";

history.scrollRestoration = "manual";
const current = () => location.hash.slice(1) || "home";
function App() {
  useSyncExternalStore(subscribe, version);
  const [{ hash, sequence }, route] = useState({
    hash: current(),
    sequence: 0,
  });
  const [page, id, sub] = hash.split("/");
  const agent = page === "agent";
  const company = db.profile.company;
  const title = agent
    ? id === "lead"
      ? "Inquiry"
      : id
    : page === "shortlist"
      ? "Your shortlist"
      : page === "properties"
        ? "Properties"
        : id
          ? home(id)?.name
          : "Real Estate";
  useEffect(() => {
    document.title = (title || "Real Estate") + " | " + company;
  }, [company, title]);
  useEffect(() => {
    const changed = () => {
      show();
      notice("");
      route((old) => ({ hash: current(), sequence: old.sequence + 1 }));
    };
    // Handle section links without the browser jumping ahead of the smooth scroll.
    const follow = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      const link = (e.target as Element).closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      if (!link || link.target || !link.hash) return;
      e.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      changed();
    };
    document.addEventListener("click", follow);
    window.addEventListener("hashchange", changed);
    window.addEventListener("storage", reloadRecords);
    const timer = window.setInterval(refresh, 30000);
    return () => {
      document.removeEventListener("click", follow);
      window.removeEventListener("hashchange", changed);
      window.removeEventListener("storage", reloadRecords);
      clearInterval(timer);
    };
  }, []);
  useLayoutEffect(() => {
    const anchor = ["about", "faqs", "contact"].includes(page)
      ? document.getElementById(page)
      : null;
    const target = anchor || document.querySelector("main");
    target?.setAttribute("tabindex", "-1");
    target?.focus({ preventScroll: true });
    const behavior =
      sequence && !matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "smooth"
        : "instant";
    if (anchor) anchor.scrollIntoView({ behavior });
    else {
      const y = returnPosition(hash);
      window.scrollTo({
        top: y,
        behavior: hash === "home" && y === 0 ? behavior : "instant",
      });
    }
  }, [hash, sequence, page]);
  return (
    <>
      {agent ? (
        <Workspace page={id || "Today"} id={sub} />
      ) : (
        <>
          <Header page={id ? "properties" : page} />
          <Buyer page={page} id={id} />
          <Footer />
        </>
      )}
      {dialog && <Modal>{dialog}</Modal>}
      <div className="toast" role="status">
        {toast}
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
