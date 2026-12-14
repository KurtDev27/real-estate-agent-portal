import React, { useState as state } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  CalendarCheck,
  ClipboardList,
  MessagesSquare,
  AlertCircle,
  History,
} from "lucide-react";
import {
  active,
  available,
  bookable,
  day,
  normalize,
  now,
  stamp,
  stages,
  statuses,
  towns,
  types,
  type Home,
  type Lead,
  type Task,
  type Visit,
} from "./data";
import {
  appointments,
  client,
  db,
  go,
  home,
  initials,
  lead,
  log,
  money,
  photo as asset,
  refresh,
  resetRecords,
  save,
  show,
  task,
  title,
} from "./store";
import { Button, Demo, Field, Form, Inquiry, LinkBox } from "./common";
import { Sidebar } from "./navigation";
import { resetSearch } from "./buyer";

export function Workspace({ page, id }: { page: string; id: string }) {
  return (
    <div className="workspace">
      <Sidebar page={page} />
      <main key={page + "/" + id} className="work-page">
        <div className="row split work-meta">
          <Demo />
          <small>Simulated access • Manila time • No login</small>
        </div>
        <div className="row split work-title">
          <h1>{page === "lead" ? "Inquiry" : page}</h1>
          <span>
            <CalendarDays />
            {stamp(day())}
          </span>
        </div>
        {page === "Today" || page === "Follow-ups" ? (
          <Today today={page === "Today"} />
        ) : page === "Inquiries" || page === "Clients" ? (
          <Directory clients={page === "Clients"} id={id} />
        ) : page === "lead" ? (
          lead(id) ? (
            <Conversation l={lead(id)} />
          ) : (
            <a href="#agent/Inquiries">Return to inquiries</a>
          )
        ) : page === "Viewings" ? (
          <Agenda />
        ) : page === "Properties" ? (
          <Inventory />
        ) : page === "Developers" ? (
          <Developers />
        ) : (
          <Preferences />
        )}
      </main>
    </div>
  );
}
function LeadLink({ l }: { l: Lead }) {
  return (
    <a className="lead-link" href={"#agent/lead/" + l.id}>
      <span className="avatar" aria-hidden="true">
        {initials(client(l).name)}
      </span>
      <span>
        <b>{client(l).name}</b> · {title(l)}
        <small>
          {l.id} · {l.stage} · {l.source}{" "}
          {l.review ? "· Review possible match" : ""}
        </small>
      </span>
    </a>
  );
}
function LeadRow({ l }: { l: Lead }) {
  return (
    <div className="item">
      <LeadLink l={l} />
      <span>{l.message}</span>
      <Button click={() => go("agent/lead/" + l.id)}>
        Open <ArrowRight />
      </Button>
    </div>
  );
}
function Directory({ clients, id }: { clients: boolean; id: string }) {
  const [q, search] = state(""),
    [filter, set] = state(clients ? "All" : "Open");
  const list = db.leads.filter(
    (l) =>
      (filter === "All" ||
        (filter === "Open" ? l.stage !== "Closed" : l.stage === filter)) &&
      normalize(
        [
          client(l).name,
          client(l).email,
          title(l),
          l.message,
          l.id,
          l.source,
        ].join(" "),
      ).includes(normalize(q)),
  );
  const people = db.clients
    .map((c, i) => ({
      ...c,
      i,
      records: db.leads.filter((l) => l.client === i),
    }))
    .filter(
      (c) =>
        normalize(c.name + " " + c.email).includes(normalize(q)) &&
        (filter === "All" || c.records.some((l) => l.stage !== "Closed")),
    );
  return (
    <>
      <div className="row">
        <input
          type="search"
          aria-label="Search"
          placeholder={
            clients
              ? "Search by client or email"
              : "Search by name, property or reference"
          }
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Filter"
          value={filter}
          onChange={(e) => set(e.target.value)}
        >
          {["All", "Open", ...(clients ? [] : stages)].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <Button
          click={() =>
            show(
              <>
                <h2>Messenger lead</h2>
                <Inquiry manual />
              </>,
            )
          }
        >
          Add Messenger lead
        </Button>
      </div>
      <h3>
        {clients
          ? people.length + (people.length === 1 ? " client" : " clients")
          : list.length + (list.length === 1 ? " inquiry" : " inquiries")}
      </h3>
      {clients
        ? people.map((c) => (
            <details key={c.i} open={id === String(c.i)}>
              <summary>
                {c.name} · {c.email}
              </summary>
              {c.records.length
                ? c.records.map((l) => <LeadRow key={l.id} l={l} />)
                : "No inquiries"}
            </details>
          ))
        : list.map((l) => <LeadRow key={l.id} l={l} />)}
    </>
  );
}
function schedule(l: Lead) {
  const t = task(l);
  show(
    <>
      <h2>{t ? "Reschedule" : "Add follow-up"}</h2>
      <p>
        {client(l).name} · {title(l)}
      </p>
      <Form
        submit={(d) => {
          const time = d.date + "T" + d.time;
          if (t) log(l, "Moved from " + stamp(t.time) + " · " + t.purpose);
          const next = { lead: l.id, time, purpose: d.purpose, result: "" };
          if (t) Object.assign(t, next);
          else db.tasks.push(next);
          log(l, "Follow-up " + stamp(time) + " · " + d.purpose);
          save();
        }}
      >
        <Field
          label="Date"
          name="date"
          type="date"
          value={t?.time.slice(0, 10) || day(1)}
        />
        <Field
          label="Time · Manila"
          name="time"
          type="time"
          value={t?.time.slice(11) || "09:00"}
        />
        <Field label="Purpose" name="purpose" value={t?.purpose} />
      </Form>
    </>,
  );
}
function outcome(
  heading: string,
  action: (result: string) => void,
  label = "Outcome",
) {
  show(
    <>
      <h2>{heading}</h2>
      <Form
        submit={(d) => {
          action(d.result);
          save();
        }}
      >
        <Field name="result" label={label} type="area" />
      </Form>
    </>,
  );
}
function TaskRow({ t }: { t: Task }) {
  const l = lead(t.lead);
  return (
    <div className="item task-row">
      <LeadLink l={l} />
      <div>
        {t.purpose}
        <small>{stamp(t.time)}</small>
      </div>
      {t.result ? (
        <span>{t.result}</span>
      ) : (
        <div className="row">
          <Button click={() => schedule(l)}>Reschedule</Button>
          <Button
            click={() =>
              outcome("Complete follow-up", (r) => {
                t.result = "Completed · " + r;
                log(l, t.result + " · " + t.purpose + " · " + stamp(t.time));
              })
            }
          >
            <Check />
            Mark complete
          </Button>
        </div>
      )}
    </div>
  );
}
const byTime = (a: { time: string }, b: { time: string }) =>
  a.time.localeCompare(b.time);
function Today({ today }: { today: boolean }) {
  const [filter, set] = state("");
  const tasks = db.tasks.filter((t) => !t.result).sort(byTime),
    open = db.leads.filter((l) => l.stage !== "Closed");
  const groups = [
    "Overdue",
    "Due today",
    "Upcoming",
    "Missing next action",
    ...(today ? ["New inquiries", "Pending viewings"] : ["History"]),
  ];
  const metrics = [
    AlertCircle,
    Clock,
    CalendarCheck,
    ClipboardList,
    today ? MessagesSquare : History,
    CalendarDays,
  ];
  const lists = [
    ...[-1, 0, 1].map((n) =>
      tasks
        .filter(
          (t) => Math.sign(t.time.slice(0, 10).localeCompare(day())) === n,
        )
        .map((t) => <TaskRow t={t} />),
    ),
    open
      .filter(
        (l) =>
          !task(l) &&
          !appointments(l).some(
            (v) => v.status === "Confirmed" && v.time > now(),
          ),
      )
      .map((l) => <LeadRow l={l} />),
    ...(today
      ? [
          open.filter((l) => l.stage === "New").map((l) => <LeadRow l={l} />),
          db.visits
            .filter((v) => v.status === "Pending")
            .map((v) => <VisitRow v={v} />),
        ]
      : [db.tasks.filter((t) => t.result).map((t) => <TaskRow t={t} />)]),
  ];
  return (
    <>
      <div className="metrics">
        {groups.map((g, i) => {
          const Icon = metrics[i];
          return (
            <button
              aria-pressed={g === filter}
              className={g === filter ? "primary" : ""}
              key={g}
              onClick={() => set(filter === g ? "" : g)}
            >
              <span>{g}</span>
              <div>
                <b>{lists[i].length}</b>
                <Icon />
              </div>
            </button>
          );
        })}
      </div>
      {filter && <Button click={() => set("")}>Show all</Button>}
      {groups.map((g, i) =>
        !filter || filter === g ? (
          <section className="work-list" key={g}>
            <h3>{g}</h3>
            {lists[i].length ? (
              lists[i].map((x, j) => (
                <React.Fragment key={j}>{x}</React.Fragment>
              ))
            ) : (
              <small>Nothing here</small>
            )}
          </section>
        ) : null,
      )}
    </>
  );
}
function Conversation({ l }: { l: Lead }) {
  const c = client(l),
    t = task(l);
  return (
    <>
      <a href="#agent/Inquiries">← Inquiries</a>
      <section className="panel">
        <h2>{c.name}</h2>
        <a href={"#agent/Clients/" + l.client}>{c.email}</a>
        <p>
          {l.id} · {title(l)} · {l.source} · {l.stage}
        </p>
        <p>{l.message}</p>
        {l.review && (
          <p role="alert">
            Review possible match. Another client shares this name or email.
            Records kept separate.
          </p>
        )}
        <Form
          submit={(d) => {
            if (d.last > day())
              throw Error("Last contact cannot be in the future.");
            l.stage = d.stage || l.stage;
            l.last = d.last;
            l.notes = d.notes;
            log(
              l,
              l.stage + " · Last contact " + stamp(l.last) + " · " + l.notes,
            );
            save();
          }}
        >
          <div className="row">
            {l.stage !== "Closed" && (
              <Field
                label="Stage"
                name="stage"
                value={l.stage}
                options={stages.slice(0, -1)}
              />
            )}
            <Field
              name="last"
              label="Last contact"
              type="date"
              value={l.last}
            />
          </div>
          <Field
            name="notes"
            label="Internal notes"
            optional
            type="area"
            value={l.notes}
          />
        </Form>
      </section>
      {l.stage !== "Closed" && (
        <div className="row">
          {!t && <Button click={() => schedule(l)}>Add follow-up</Button>}
          <Button
            click={() =>
              outcome(
                "Close inquiry",
                (r) => {
                  l.stage = "Closed";
                  if (t) t.result = "Cancelled · " + r;
                  log(
                    l,
                    "Closed" +
                      (t ? " · Cancelled " + t.purpose : "") +
                      " · " +
                      r,
                  );
                },
                "Reason",
              )
            }
          >
            Close inquiry
          </Button>
        </div>
      )}
      {t && <TaskRow t={t} />}
      {appointments(l).map((v, i) => (
        <VisitRow key={i} v={v} />
      ))}
      <h3>Timeline</h3>
      {l.log.map((x, i) => (
        <p className="item" key={i}>
          {x}
        </p>
      ))}
    </>
  );
}
function checkSlot(v: Visit, time: string) {
  if (!bookable(home(lead(v.lead).property)))
    throw Error("Review required. Listing unavailable.");
  if (time <= now()) throw Error("Choose a future time.");
  const ms = (s: string) => Date.parse(s + "+08:00");
  const conflict = db.visits.find(
    (b) =>
      b !== v &&
      b.status === "Confirmed" &&
      Math.abs(ms(time) - ms(b.time)) < 3600000,
  );
  if (conflict)
    throw Error(
      "Schedule conflict · " +
        title(lead(conflict.lead)) +
        " at " +
        stamp(conflict.time) +
        ". Choose another time.",
    );
}
function moveVisit(v: Visit, error = "") {
  show(
    <>
      <h2>Reschedule viewing</h2>
      {error && <p role="alert">{error}</p>}
      <Form
        label="Offer new time"
        submit={(d) => {
          checkSlot(v, d.time);
          log(
            lead(v.lead),
            "Viewing moved from " +
              stamp(v.time) +
              " to " +
              stamp(d.time) +
              " · Pending",
          );
          v.time = d.time;
          v.status = "Pending";
          save();
        }}
      >
        <Field
          name="time"
          label="New time · Manila"
          type="datetime-local"
          min={now()}
          value={v.time}
        />
        <small>60 minutes • Confirm separately</small>
      </Form>
    </>,
  );
}
function VisitRow({ v }: { v: Visit }) {
  const l = lead(v.lead);
  function update(status: string, r = "") {
    v.status = status;
    v.outcome = r;
    log(l, "Viewing " + status + " · " + stamp(v.time) + " " + r);
  }
  return (
    <div className="item">
      <LeadLink l={l} />
      <div>
        {stamp(v.time)}
        <small>
          {v.status} · 60 min {v.outcome}
        </small>
        {active(v) && !bookable(home(l.property)) && (
          <strong>Review required · Listing unavailable</strong>
        )}
      </div>
      {active(v) && (
        <div className="row">
          {v.status === "Pending" ? (
            <Button
              click={() => {
                try {
                  checkSlot(v, v.time);
                  update("Confirmed");
                  save();
                } catch (e) {
                  moveVisit(v, (e as Error).message);
                }
              }}
            >
              Confirm
            </Button>
          ) : (
            <Button
              click={() =>
                outcome("Complete viewing", (r) => update("Completed", r))
              }
            >
              Complete
            </Button>
          )}
          <Button click={() => moveVisit(v)}>Reschedule</Button>
          <Button
            click={() =>
              outcome("Cancel viewing", (r) => update("Cancelled", r), "Reason")
            }
          >
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}
function Agenda() {
  const [date, set] = state(day()),
    [filter, select] = state("All");
  const month = date.slice(0, 7),
    start = new Date(month + "-01T00:00Z"),
    count = new Date(
      Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0),
    ).getUTCDate();
  const visits = db.visits
    .slice()
    .sort(byTime)
    .filter(
      (v) =>
        filter === "All" ||
        (filter === "Review"
          ? active(v) && !bookable(home(lead(v.lead).property))
          : v.status === filter),
    );
  return (
    <>
      <div className="row">
        <input
          aria-label="Agenda date"
          type="date"
          value={date}
          onChange={(e) => e.target.value && set(e.target.value)}
        />
        <select
          aria-label="Viewing status"
          value={filter}
          onChange={(e) => select(e.target.value)}
        >
          {[
            "All",
            "Pending",
            "Confirmed",
            "Review",
            "Cancelled",
            "Completed",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      <div className="calendar">
        {"SMTWTFS".split("").map((x, i) => (
          <b key={i}>{x}</b>
        ))}
        {Array.from({ length: count }, (_, i) => {
          const s = month + "-" + String(i + 1).padStart(2, "0");
          return (
            <button
              style={!i ? { gridColumnStart: start.getUTCDay() + 1 } : {}}
              aria-label={stamp(s)}
              aria-pressed={date === s}
              className={date === s ? "primary" : ""}
              key={i}
              onClick={() => set(s)}
            >
              {i + 1}
              {visits.some((v) => v.time.startsWith(s)) && " •"}
            </button>
          );
        })}
      </div>
      {[true, false].map((on) => (
        <section key={String(on)}>
          <h3>{on ? "Agenda · " + stamp(date) : "Other dates"}</h3>
          {!visits.some((v) => v.time.startsWith(date) === on) && (
            <small>No viewings</small>
          )}
          {visits
            .filter((v) => v.time.startsWith(date) === on)
            .map((v, i) => (
              <VisitRow v={v} key={i} />
            ))}
        </section>
      ))}
    </>
  );
}

function Editor({ h }: { h?: Home }) {
  const [photo, pick] = state(h?.photo || 1),
    [status, set] = state(h?.status || statuses[3]);
  return (
    <>
      <h2>{h ? "Edit property" : "Add property"}</h2>
      <Form
        submit={(d) => {
          if (+d.lot < 1 || +d.floor < 1 || +d.price < 1)
            throw Error("Use positive prices and sizes.");
          if (d.checked > day())
            throw Error("Last checked cannot be in the future.");
          if (+d.floor > +d.lot * 2)
            throw Error("Floor area exceeds two full lot levels.");
          if (
            h?.status === statuses[3] &&
            status === available &&
            (!d.verify || d.checked !== day())
          )
            throw Error(
              "Confirm the sample availability and set last checked to today.",
            );
          const { verify, ...fields } = d;
          const next = {
            ...fields,
            price: +d.price,
            beds: +d.beds,
            baths: +d.baths,
            parking: +d.parking,
            lot: +d.lot,
            floor: +d.floor,
            photo,
            dev: db.developers.indexOf(d.dev),
          } as Home;
          if (h) {
            const changes = (Object.keys(next) as (keyof Home)[])
              .filter((k) => h[k] !== next[k])
              .map((k) => k + " " + h[k] + " → " + next[k]);
            h.log.unshift(
              stamp(now()) +
                " · " +
                (changes.join(", ") || "Checked") +
                (verify ? " · Sample confirmed" : ""),
            );
            Object.assign(h, next);
          } else
            db.homes.push({
              ...next,
              id: String(db.homes.length + 1),
              archived: false,
              log: [stamp(now()) + " · Added " + status],
            });
          save();
        }}
      >
        <Field name="name" label="Property name" value={h?.name} />
        <label>
          Status
          <select
            name="status"
            value={status}
            onChange={(e) => set(e.target.value)}
          >
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        {h?.status === statuses[3] && status === available && (
          <label className="row">
            <input type="checkbox" name="verify" required />
            Confirm sample availability today
          </label>
        )}
        <Field name="source" label="Availability source" value={h?.source} />
        <Field
          name="checked"
          type="date"
          label="Last checked"
          value={h?.checked || day()}
        />
        <Field
          name="dev"
          label="Developer"
          options={db.developers}
          value={db.developers[h?.dev || 0]}
        />
        <Field name="town" label="Location" options={towns} value={h?.town} />
        <Field
          name="type"
          label="Property type"
          options={types}
          value={h?.type}
        />
        <div className="pair">
          {(["price", "beds", "baths", "parking", "floor", "lot"] as const).map(
            (k, i) => (
              <Field
                key={k}
                name={k}
                label={
                  [
                    "Price (PHP)",
                    "Bedrooms",
                    "Bathrooms",
                    "Parking",
                    "Floor m²",
                    "Lot m²",
                  ][i]
                }
                type="number"
                min={k === "parking" ? 0 : 1}
                max={Number.MAX_SAFE_INTEGER}
                value={h?.[k]}
              />
            ),
          )}
        </div>
        <Field name="amenities" label="Amenities" value={h?.amenities} />
        <Field name="finance" label="Sample financing" value={h?.finance} />
        <label>
          Cover photo
          <select
            aria-label="Cover photo"
            value={photo}
            onChange={(e) => pick(+e.target.value)}
          >
            {rowsPhotos.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <img width="180" src={asset(photo)} alt="Selected exterior" />
      </Form>
      {h && (
        <>
          <h3>Listing history</h3>
          {h.log.map((s, i) => (
            <p key={i}>{s}</p>
          ))}
        </>
      )}
    </>
  );
}
const rowsPhotos = Array.from({ length: 12 }, (_, i) => i + 1);
let selection: string[] = [];
function Inventory() {
  const [q, search] = state(""),
    [archive, toggle] = state(false);
  selection = selection.filter((id) => bookable(home(id)));
  const path = "shortlist/" + selection.join(",");
  const list = db.homes.filter(
    (h) =>
      h.archived === archive &&
      normalize(
        [h.id, h.name, h.town, db.developers[h.dev], h.status].join(" "),
      ).includes(normalize(q)),
  );
  return (
    <>
      <div className="row">
        <input
          type="search"
          aria-label="Search listings"
          placeholder="Search listings"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <Button click={() => toggle(!archive)}>
          {archive ? "Current listings" : "Archived"}
        </Button>
        <Button click={() => show(<Editor />)}>Add property</Button>
      </div>
      <div className="panel shortlist-panel">
        <b>Shortlist · {selection.length}/3</b>
        <p>
          Choose up to three available homes. Local edits stay in this browser.
        </p>
        {!!selection.length && (
          <div className="row">
            <LinkBox key={path} path={path} />
            <a className="primary" href={"#" + path}>
              Open shortlist
            </a>
          </div>
        )}
      </div>
      {!list.length && <p>No matching listings</p>}
      {list.map((h) => (
        <div className="item inventory-row" key={h.id}>
          <label className="row">
            {bookable(h) && (
              <input
                aria-label={"Select " + h.name}
                type="checkbox"
                checked={selection.includes(h.id)}
                disabled={selection.length === 3 && !selection.includes(h.id)}
                onChange={(e) => {
                  selection = e.target.checked
                    ? [...selection, h.id]
                    : selection.filter((id) => id !== h.id);
                  refresh();
                }}
              />
            )}
            <img width="76" height="57" src={asset(h.photo)} alt="" />
            <span>
              {h.id} · {h.name}
              <small>{h.town}</small>
            </span>
          </label>
          <div>
            {money(h.price)}
            <small>
              {db.developers[h.dev]} · {h.status}
            </small>
          </div>
          <div className="row">
            <Button click={() => show(<Editor h={h} />)}>Edit</Button>
            <Button
              click={() => {
                h.archived = !archive;
                h.log.unshift(
                  stamp(now()) + (archive ? " · Restored" : " · Archived"),
                );
                save();
              }}
            >
              {archive ? "Restore" : "Archive"}
            </Button>
          </div>
        </div>
      ))}
    </>
  );
}
function Developers() {
  function edit(i: number) {
    show(
      <>
        <h2>Developer</h2>
        <Form
          submit={(d) => {
            if (
              db.developers.some(
                (x, j) => j !== i && normalize(x) === normalize(d.name),
              )
            )
              throw Error("Developer already exists.");
            db.homes
              .filter((h) => h.dev === i)
              .forEach((h) =>
                h.log.unshift(
                  stamp(now()) + " · Developer renamed to " + d.name,
                ),
              );
            db.developers[i] = d.name;
            save();
          }}
        >
          <Field label="Developer name" name="name" value={db.developers[i]} />
        </Form>
      </>,
    );
  }
  return (
    <>
      <Button click={() => edit(db.developers.length)}>Add developer</Button>
      {db.developers.map((x, i) => (
        <div key={i} className="item">
          {x}
          <Button click={() => edit(i)}>Rename</Button>
        </div>
      ))}
    </>
  );
}
function Preferences() {
  return (
    <div className="preferences">
      <section className="panel">
        <h2>Public profile</h2>
        <p>
          Use sample details only. Changes appear in the buyer view in this
          browser.
        </p>
        <Form
          submit={(d) => {
            db.profile = { company: d.company, name: d.name, intro: d.intro };
            save();
          }}
        >
          <Field
            name="company"
            label="Company name"
            value={db.profile.company}
            maxLength={36}
            placeholder="Your Company"
          />
          <Field
            name="name"
            label="Agent name"
            maxLength={40}
            placeholder="Your Agent Name"
            value={db.profile.name}
          />
          <Field
            name="intro"
            label="Agent introduction"
            maxLength={450}
            placeholder="Your profile here"
            type="area"
            value={db.profile.intro}
          />
        </Form>
      </section>
      <a href="#home">Return to buyer view</a>
      <p>
        This demo only stores records in this browser. No real messages or
        bookings.
      </p>
      <Button
        click={() =>
          show(
            <>
              <h2>Reset demo data?</h2>
              <p>
                Replace this app’s local edits and inquiries with the original
                samples?
              </p>
              <Button
                click={() => {
                  selection = [];
                  resetSearch();
                  resetRecords();
                  go("agent/Today");
                }}
              >
                Confirm reset
              </Button>
            </>,
          )
        }
      >
        Reset demo data
      </Button>
    </div>
  );
}
