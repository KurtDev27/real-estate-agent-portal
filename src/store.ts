import { seed, key, stamp, now, defaultProfile, type Lead } from "./data";
import type { ReactNode } from "react";
const read = () =>
  JSON.parse(localStorage.getItem(key) || "null") as ReturnType<typeof seed>;
export let db = read() || seed();
if (!read()) localStorage.setItem(key, JSON.stringify(db));
export const home = (id: string) => db.homes.find((h) => h.id === id);
export const title = (l: Lead) => home(l.property)?.name || "General inquiry";
export const lead = (id: string) => db.leads.find((l) => l.id === id)!;
export const client = (l: Lead) => db.clients[l.client];
export const task = (l: Lead) =>
  db.tasks.find((t) => t.lead === l.id && !t.result);
export const appointments = (l: Lead) =>
  db.visits.filter((v) => v.lead === l.id);
export const log = (l: Lead, s: string) =>
  l.log.unshift(stamp(now()) + " · " + s);
export const money = (n: number) => "₱" + n.toLocaleString("en-US");
export const url = (s: string) => location.origin + location.pathname + "#" + s;
export const go = (s: string) => (location.hash = s);

export const photo = (id: number | string) =>
  import.meta.env.BASE_URL + id + ".webp";
export const agentName = () =>
  db.profile.name === defaultProfile.name ? "the agent" : db.profile.name;
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((x) => x[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

// The store is shared by all routes and the storage listener for other tabs.
let revision = 0;
const listeners = new Set<() => void>();
export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
export const version = () => revision;
export let dialog: ReactNode = null;
export let toast = "";
let timer = 0;
export function refresh() {
  revision++;
  listeners.forEach((fn) => fn());
}
export function show(node: ReactNode = null) {
  dialog = node;
  refresh();
}
export function notice(text: string) {
  clearTimeout(timer);
  toast = text;
  if (text) timer = window.setTimeout(() => notice(""), 2400);
  refresh();
}
export function reloadRecords(event: StorageEvent) {
  if (event.key !== key) return;
  db = read() || seed();
  show();
  notice("Records updated in another tab");
}
export function resetRecords() {
  db = seed();
  save();
}
export function save(close = true) {
  try {
    localStorage.setItem(key, JSON.stringify(db));
  } catch {
    db = read() || seed();
    refresh();
    throw Error("Could not save. Check browser storage and retry.");
  }
  refresh();
  if (close) show();
  notice("Saved in this browser");
}
