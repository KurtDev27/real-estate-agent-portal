import React, { useEffect, useRef, useState as state } from "react";
import { X, ArrowRight, Check, Copy } from "lucide-react";
import { bookable, demo, day, normalize, now, stamp } from "./data";
import { db, go, home, log, save, show, url } from "./store";
export function Form({
  children,
  submit,
  label = "Save",
}: {
  children: React.ReactNode;
  submit: (data: Record<string, string>) => void;
  label?: string;
}) {
  const [error, set] = state(""),
    lock = useRef(false);
  return (
    <form
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault();
        if (lock.current) return;
        lock.current = true;
        try {
          const data = Object.fromEntries(
            Array.from(new FormData(e.currentTarget), ([k, v]) => [
              k,
              String(v).trim(),
            ]),
          );
          for (const el of Array.from(
            e.currentTarget.elements,
          ) as HTMLInputElement[])
            if (el.required && !data[el.name]) {
              el.focus();
              throw Error(
                "Please fill in " + el.labels?.[0]?.firstChild?.textContent,
              );
            }
          submit(data);
          set("");
          setTimeout(() => (lock.current = false), 700);
        } catch (e) {
          set((e as Error).message);
          lock.current = false;
        }
      }}
    >
      {children}
      {error && <p role="alert">{error}</p>}
      <button className="primary">
        {label}
        <ArrowRight />
      </button>
    </form>
  );
}
export function Field({
  name,
  label,
  type = "text",
  value = "",
  options,
  optional = false,
  ...props
}: {
  name: string;
  label: string;
  type?: string;
  value?: string | number;
  options?: string[];
  optional?: boolean;
  maxLength?: number;
  placeholder?: string;
  min?: string | number;
  max?: number;
  step?: string;
  pattern?: string;
}) {
  const attrs = { name, required: !optional, defaultValue: value };
  return (
    <label>
      {label}
      {options ? (
        <select {...attrs}>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : type === "area" ? (
        <textarea
          {...attrs}
          maxLength={props.maxLength}
          placeholder={props.placeholder}
        />
      ) : (
        <input {...attrs} type={type} {...props} />
      )}
    </label>
  );
}
export const Button = ({
  children,
  click,
}: {
  children: React.ReactNode;
  click: () => void;
}) => (
  <button type="button" onClick={click}>
    {children}
  </button>
);
export const Demo = () => <small>Demo • Sample data only</small>;
export function Modal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog aria-label="Demo details" ref={ref} onCancel={() => show()}>
      <div className="row split">
        <Demo />
        <button aria-label="Close dialog" onClick={() => show()}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function LinkBox({ path }: { path: string }) {
  const [msg, set] = state("Copy link"),
    ref = useRef<HTMLInputElement>(null);
  return (
    <div className="row">
      <input
        readOnly
        aria-label="Share link"
        value={url(path)}
        onFocus={(e) => e.target.select()}
        ref={ref}
      />
      <Button
        click={async () => {
          try {
            await navigator.clipboard.writeText(url(path));
            set("Copied");
          } catch {
            ref.current?.focus();
            ref.current?.select();
            set("Select and copy manually");
          }
        }}
      >
        <Copy />
        {msg}
      </Button>
    </div>
  );
}
export function Inquiry({
  property = "",
  view = false,
  manual = false,
}: {
  property?: string;
  view?: boolean;
  manual?: boolean;
}) {
  const [sample, fill] = state(0),
    [done, finish] = state("");
  const h = home(property);
  if (done)
    return (
      <section className="confirmation" role="status">
        <Check />
        <h3>
          {done} · {h?.name || "General inquiry"}
        </h3>
        Demo inquiry saved. Walang aktuwal na mensaheng ipinadala.
        {view && <p>Pending confirmation • Sample viewing only</p>}
        <Button
          click={() => {
            finish("");
            fill(0);
          }}
        >
          New inquiry
        </Button>
      </section>
    );
  return (
    <Form
      label={manual ? "Save lead" : view ? "Submit request" : "Submit inquiry"}
      submit={(d) => {
        const email = normalize(d.email),
          name = d.name,
          p = manual ? d.property : property;
        if (!/^[a-z0-9_%+-]+(?:\.[a-z0-9_%+-]+)*@example\.com$/i.test(email))
          throw Error("Use a valid sample email ending in @example.com.");
        if (view && (!bookable(home(p)) || d.time <= now()))
          throw Error("Choose an available property and a future time.");
        let index = db.clients.findIndex(
          (c) =>
            normalize(c.email) === email &&
            normalize(c.name) === normalize(name),
        );
        const review = db.clients.some(
          (c, i) =>
            i !== index &&
            (normalize(c.email) === email ||
              normalize(c.name) === normalize(name)),
        );
        if (index < 0) index = db.clients.push({ name, email }) - 1;
        let l = db.leads.find(
          (l) =>
            l.client === index &&
            l.property === p &&
            l.stage !== "Closed" &&
            view,
        );
        if (!l) {
          l = {
            id: "IN-" + (1001 + db.leads.length),
            property: p,
            client: index,
            message: d.message,
            source: manual ? "Messenger" : "Website",
            stage: "New",
            notes: d.notes || "",
            last: day(),
            log: [],
            review,
          };
          db.leads.unshift(l);
        }
        l.last = day();
        log(
          l,
          (view ? "Pending viewing " + stamp(d.time) : l.source) +
            " · " +
            d.message,
        );
        if (view)
          db.visits.unshift({
            lead: l.id,
            status: "Pending",
            time: d.time,
            outcome: "",
          });
        save(manual);
        if (manual) go("agent/lead/" + l.id);
        else finish(l.id);
      }}
    >
      {h && (
        <strong>
          {h.id} · {h.name}
        </strong>
      )}
      {manual && (
        <label>
          Property
          <select name="property">
            <option value="">General inquiry</option>
            {db.homes
              .filter((h) => !h.archived)
              .map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
          </select>
        </label>
      )}
      <div className="row split">
        <small>Fictional details only</small>
        <Button click={() => fill(sample + 1)}>Fill sample details</Button>
      </div>
      <div className="stack" key={sample}>
        <Field
          label="Sample name"
          name="name"
          value={sample ? demo.name : ""}
        />
        <Field
          label="Demo email (@example.com)"
          type="email"
          name="email"
          value={sample ? demo.email : ""}
        />
        <Field
          label="Message"
          name="message"
          type="area"
          value={
            sample ? (view ? "Pwede po bang mag-view?" : demo.message) : ""
          }
        />
      </div>
      {manual && (
        <Field name="notes" label="Internal notes" optional type="area" />
      )}
      {view && (
        <>
          <Field
            name="time"
            label="Requested time · Manila"
            type="datetime-local"
            min={now()}
          />
          <small>60 minutes • Pending until confirmed in the demo</small>
        </>
      )}
    </Form>
  );
}
