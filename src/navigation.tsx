import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CalendarDays,
  ClipboardList,
  House,
  LayoutDashboard,
  Menu,
  MessagesSquare,
  MessageCircle,
  Settings,
  Sun,
  Users,
  UserRound,
  X,
} from "lucide-react";
import { Demo } from "./common";
import { db, initials } from "./store";
import { defaultProfile } from "./data";

const links = {
  home: "Home",
  properties: "Properties",
  about: "About the agent",
  faqs: "FAQs",
  contact: "Contact",
};
const agentPages = [
  ["Today", Sun],
  ["Inquiries", MessagesSquare],
  ["Clients", Users],
  ["Follow-ups", ClipboardList],
  ["Viewings", CalendarDays],
  ["Properties", House],
  ["Developers", Building2],
  ["Settings", Settings],
] as const;

function Logo() {
  return (
    <a className="logo" href="#home" aria-label={db.profile.company + " home"}>
      <img
        src={import.meta.env.BASE_URL + "mark.svg"}
        width="44"
        height="44"
        alt=""
      />
      <span>
        {db.profile.company}
        <small>Real Estate</small>
      </span>
    </a>
  );
}

export function Avatar() {
  return (
    <span className="avatar" aria-hidden="true">
      {db.profile.name === defaultProfile.name ? (
        <UserRound />
      ) : (
        initials(db.profile.name)
      )}
    </span>
  );
}

// The native dialog keeps keyboard focus within the open navigation.
function MobileMenu({
  agent = false,
  children,
}: {
  agent?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const wide = matchMedia("(min-width: 941px)");
    const dismiss = () => ref.current?.close();
    wide.addEventListener("change", dismiss);
    window.addEventListener("hashchange", dismiss);
    return () => {
      wide.removeEventListener("change", dismiss);
      window.removeEventListener("hashchange", dismiss);
    };
  }, []);
  const name = agent ? "Agent menu" : "Menu";
  return (
    <>
      <button
        className="mobile menu-button"
        aria-label={name}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => {
          ref.current?.showModal();
          setOpen(true);
        }}
      >
        <Menu />
      </button>
      <dialog
        className={"drawer" + (agent ? " agent-drawer" : "")}
        aria-label={agent ? "Workspace navigation" : "Site navigation"}
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (
            (e.target as Element).closest("a") ||
            (e.clientX < e.currentTarget.getBoundingClientRect().left &&
              e.target === e.currentTarget)
          )
            ref.current?.close();
        }}
      >
        <div className="row split">
          <Logo />
          <button aria-label="Close menu" onClick={() => ref.current?.close()}>
            <X />
          </button>
        </div>
        {open && children}
        <Demo />
      </dialog>
    </>
  );
}

function AgentEntry() {
  return (
    <a
      className="agent-entry"
      title="Simulated access only"
      href="#agent/Today"
    >
      <LayoutDashboard />
      Open agent demo <ArrowUpRight />
    </a>
  );
}

export function Header({ page }: { page: string }) {
  const [active, highlight] = useState(page);
  useEffect(() => {
    if (!["home", "about", "faqs", "contact"].includes(page)) {
      highlight("properties");
      return;
    }
    const sync = () => {
      const visible = (id: string) => {
        const el = document.getElementById(id);
        return (
          el &&
          el.getBoundingClientRect().top < Math.min(240, innerHeight * 0.36)
        );
      };
      const bottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 3;
      const inContact = visible("contact") || bottom;
      highlight(
        inContact && (page !== "faqs" || !visible("faqs") || innerWidth <= 940)
          ? "contact"
          : visible("faqs") || bottom
            ? "faqs"
            : visible("about")
              ? "about"
              : "home",
      );
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [page]);
  const nav = (
    <nav aria-label="Buyer">
      {Object.entries(links).map(([id, label]) => (
        <a
          key={id}
          href={"#" + id}
          aria-current={id === active ? "location" : undefined}
          className={id === "contact" ? "contact-link" : ""}
        >
          {id === "contact" && <MessageCircle />}
          {label}
        </a>
      ))}
    </nav>
  );
  return (
    <>
      <div className="utility">
        <div className="wrap row split">
          <Demo />
          <AgentEntry />
        </div>
      </div>
      <header>
        <div className="wrap row split">
          <Logo />
          <div className="desktop">{nav}</div>
          <MobileMenu>
            {nav}
            <AgentEntry />
          </MobileMenu>
        </div>
      </header>
    </>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="wrap row split">
        <Logo />
        <small>Simulated access only • No messages or bookings sent</small>
        <AgentEntry />
      </div>
    </footer>
  );
}
export function Sidebar({ page }: { page: string }) {
  const nav = (
    <nav aria-label="Workspace">
      {agentPages.map(([label, Icon]) => (
        <a
          key={label}
          href={"#agent/" + label}
          aria-current={
            label === (page === "lead" ? "Inquiries" : page)
              ? "page"
              : undefined
          }
        >
          <Icon />
          {label}
        </a>
      ))}
      <a href="#home">
        <ArrowLeft />
        Buyer view
      </a>
    </nav>
  );
  return (
    <aside>
      <Logo />
      <div className="desktop">
        <span className="caption">Agent workspace</span>
        {nav}
        <a className="profile-link" href="#agent/Settings">
          <Avatar />
          <span>
            {db.profile.name}
            <small>Agent profile</small>
          </span>
        </a>
      </div>
      <MobileMenu agent>{nav}</MobileMenu>
    </aside>
  );
}
