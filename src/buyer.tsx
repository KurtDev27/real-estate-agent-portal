import { useState as state } from "react";
import {
  MapPin,
  Tag,
  House,
  Search,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  SlidersHorizontal,
  BedDouble,
  Bath,
  Maximize,
  ChevronDown,
  CalendarDays,
  Copy,
  MessageCircle,
} from "lucide-react";
import {
  available,
  bookable,
  featured,
  normalize,
  rooms,
  stamp,
  statuses,
  towns,
  types,
  type Home,
} from "./data";
import {
  db,
  agentName,
  go,
  home,
  money,
  notice,
  photo,
  refresh,
  show,
  url,
} from "./store";
import { Button, Inquiry, LinkBox } from "./common";
import { Avatar } from "./navigation";

const defaults = {
  q: "",
  town: "",
  price: "",
  type: "",
  beds: "",
  status: available,
  sort: "",
};
let filters = { ...defaults },
  scrollYBefore = 0,
  from = "properties";
export function resetSearch() {
  filters = { ...defaults };
  scrollYBefore = 0;
  from = "properties";
  sessionStorage.removeItem("estate-return");
}
const backData = sessionStorage.getItem("estate-return");
if (backData && location.hash.startsWith("#home/")) {
  const [origin, y, previous, property] = JSON.parse(backData);
  if (location.hash === "#home/" + property) {
    from = origin;
    scrollYBefore = y;
    filters = previous;
  }
}
export function returnPosition(hash: string) {
  if (hash !== from) return 0;
  const position = scrollYBefore;
  scrollYBefore = 0;
  return position;
}
const prices = [
  1500000, 2000000, 2500000, 3000000, 3500000, 4000000, 4500000, 5000000,
];
function Pick({
  k,
  label,
  list,
  update,
}: {
  k: keyof typeof defaults;
  label: string;
  list: (string | number)[];
  update: () => void;
}) {
  return (
    <label>
      {label}
      <select
        aria-label={label}
        value={filters[k]}
        onChange={(e) => {
          filters[k] = e.target.value;
          update();
        }}
      >
        <option value="">
          {k === "town"
            ? "All locations"
            : k === "price"
              ? "Any price"
              : k === "sort"
                ? "Default order"
                : "All"}
        </option>
        {list.map((x) => (
          <option value={x} key={x}>
            {k === "price" ? money(+x) : x}
          </option>
        ))}
      </select>
      <ChevronDown />
    </label>
  );
}
function Filters({ hero = false }: { hero?: boolean }) {
  const [, tick] = state(0);
  const pick = (
    k: keyof typeof defaults,
    label: string,
    list: (string | number)[],
  ) => (
    <Pick
      {...{
        k,
        label,
        list,
        update: () => {
          tick((x) => x + 1);
          if (!hero) refresh();
        },
      }}
    />
  );
  return (
    <div className={hero ? "finder" : "filters"}>
      <div>
        <MapPin />
        {pick("town", "Location", towns)}
      </div>
      <div>
        <Tag />
        {pick("price", "Maximum price", prices)}
      </div>
      {hero && (
        <div>
          <House />
          {pick("type", "Property type", types)}
        </div>
      )}
      {hero ? (
        <button
          className="primary"
          onClick={() => {
            filters = {
              ...defaults,
              town: filters.town,
              price: filters.price,
              type: filters.type,
            };
            scrollYBefore = 0;
            go("properties");
          }}
        >
          <Search />
          Search homes
        </button>
      ) : (
        <>
          {pick("type", "Property type", types)}
          {pick(
            "beds",
            "Bedrooms",
            [...new Set(db.homes.map((h) => h.beds))].sort((a, b) => a - b),
          )}
          {pick("status", "Status", statuses)}
          {pick("sort", "Sort by price", ["Low to high", "High to low"])}
          <Button
            click={() => {
              filters = { ...defaults };
              refresh();
              show();
            }}
          >
            Clear filters
          </Button>
        </>
      )}
    </div>
  );
}
function Badge({ h }: { h: Home }) {
  return (
    <span className={"badge " + (bookable(h) ? "yes" : "")}>
      {h.archived ? "Archived" : h.status}
    </span>
  );
}
function Facts({ h }: { h: Home }) {
  return (
    <div className="row facts">
      <span>
        <BedDouble />
        {h.beds} bed{h.beds === 1 ? "" : "s"}
      </span>
      <span>
        <Bath />
        {h.baths} bath{h.baths === 1 ? "" : "s"}
      </span>
      <span>
        <Maximize />
        {h.floor} m² floor
      </span>
    </div>
  );
}
function Cards({ ids, compare = false }: { ids: string[]; compare?: boolean }) {
  return (
    <div className="grid">
      {ids.map((id) => {
        const h = home(id);
        return !h || h.archived ? (
          <p key={id}>This property is no longer listed.</p>
        ) : (
          <a
            className="card"
            key={id}
            href={"#home/" + id}
            onClick={() => {
              from = location.hash.startsWith("#shortlist/")
                ? location.hash.slice(1)
                : location.hash === "#properties"
                  ? "properties"
                  : "home";
              scrollYBefore = window.scrollY;
              sessionStorage.setItem(
                "estate-return",
                JSON.stringify([from, scrollYBefore, filters, id]),
              );
            }}
          >
            <div className="photo">
              <img
                src={photo(h.photo)}
                loading="lazy"
                alt={h.name + " exterior"}
              />
              <Badge h={h} />
            </div>
            <div className="pad">
              <div className="property-type">{h.type}</div>
              <h3>
                {h.name}
                <ArrowUpRight />
              </h3>
              <span className="row muted">
                <MapPin />
                {h.town}, Nueva Ecija
              </span>
              <strong>{money(h.price)}</strong>
              <Facts h={h} />
              {compare && (
                <p>
                  {h.lot} m² lot · {db.developers[h.dev]}
                </p>
              )}
            </div>
          </a>
        );
      })}
    </div>
  );
}

function Landing() {
  const picks = featured.filter((id) => !home(id)?.archived);
  return (
    <main className="landing">
      <div className="hero">
        <div className="wrap">
          <div className="eyebrow">Homes for sale</div>
          <h1>
            Find a home in
            <br />
            <i>Nueva Ecija</i>
            <span>.</span>
          </h1>
          <p>Mga bahay na pasok sa budget at pangarap mo.</p>
        </div>
      </div>
      <div className="wrap search-dock">
        <Filters hero />
      </div>
      <div className="wrap">
        {!!picks.length && (
          <section className="featured">
            <div className="row split heading">
              <h2>Featured homes</h2>
              <a href="#properties">
                View all properties <ArrowRight />
              </a>
            </div>
            <Cards ids={picks} />
          </section>
        )}
        <section className="guide">
          <h2>How it works</h2>
          <div className="grid">
            {[
              {
                Icon: Search,
                label: "Choose a home",
                text: "Piliin ang lugar, presyo at uri ng bahay na gusto mo.",
              },
              {
                Icon: MessageCircle,
                label: "Ask " + agentName(),
                text: "Magtanong tungkol sa presyo, financing o availability.",
              },
              {
                Icon: CalendarDays,
                label: "Request a viewing",
                text: "Pumili ng oras at hintayin ang confirmation sa demo.",
              },
            ].map(({ Icon, label, text }, i) => (
              <div key={i}>
                <div className="row">
                  <Icon />
                  <span>Step 0{i + 1}</span>
                </div>
                <h3>{label}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>
        <section id="about" className="agent-bio">
          <div>
            <div className="row">
              <Avatar />
              <div className="eyebrow">About the agent</div>
            </div>
            <h2>{db.profile.name}</h2>
            <p>{db.profile.intro}</p>
            <a href="#contact" className="primary">
              Get in touch <ArrowRight />
            </a>
          </div>
          <img
            loading="lazy"
            src={photo(13)}
            alt="Illustrative living area with light wood furniture"
          />
        </section>
        <section className="two support">
          <div id="faqs">
            <div className="eyebrow">Buyer guide</div>
            <h2>FAQs</h2>
            {[
              [
                "Updated ba ang availability?",
                "Tingnan ang last checked date sa bawat property. Sample details lang ito.",
              ],
              [
                "May financing ba?",
                "Depende sa property at lender. Ask about sample options.",
              ],
              [
                "Binabaha ba ang lugar?",
                "Hindi pa verified ang flood history. Ipa-check muna sa agent.",
              ],
              [
                "Confirmed na ba ang viewing?",
                "Pending muna ang request. Walang aktuwal na booking.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <ChevronDown />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
          <div id="contact" className="panel">
            <h2>Contact {agentName()}</h2>
            <Inquiry />
          </div>
        </section>
      </div>
    </main>
  );
}
function Catalog() {
  const f = filters;
  const results = db.homes
    .filter(
      (h) =>
        !h.archived &&
        normalize(h.name + " " + db.developers[h.dev]).includes(
          normalize(f.q),
        ) &&
        (!f.town || h.town === f.town) &&
        (!f.price || h.price <= +f.price) &&
        (!f.type || f.type === h.type) &&
        (!f.beds || +f.beds === h.beds) &&
        (!f.status || f.status === h.status),
    )
    .sort((a, b) =>
      !f.sort ? 0 : (a.price - b.price) * (f.sort === "Low to high" ? 1 : -1),
    );
  return (
    <>
      <div className="eyebrow">Nueva Ecija</div>
      <h1>Properties</h1>
      <div className="row search-line">
        <Search />
        <input
          type="search"
          placeholder="Search homes"
          aria-label="Search properties"
          value={f.q}
          onChange={(e) => {
            f.q = e.target.value;
            refresh();
          }}
        />
        <button
          className="mobile"
          onClick={() =>
            show(
              <>
                <h2>Filters</h2>
                <Filters />
                <Button click={() => show()}>Show results</Button>
              </>,
            )
          }
        >
          <SlidersHorizontal />
          Filters
        </button>
      </div>
      <div className="desktop">
        <Filters />
      </div>
      <h3 aria-live="polite">
        {results.length} {results.length === 1 ? "home" : "homes"} found
      </h3>
      {results.length ? (
        <Cards ids={results.map((h) => h.id)} />
      ) : (
        <div className="panel">
          No homes match. Try another town or price.{" "}
          <Button
            click={() => {
              filters = { ...defaults };
              refresh();
            }}
          >
            Clear filters
          </Button>
        </div>
      )}
    </>
  );
}
function Detail({ id }: { id: string }) {
  const h = home(id),
    [pic, set] = state(0);
  if (!h || h.archived)
    return (
      <p>
        <a href={"#" + from}>← Back</a> · Listing unavailable.{" "}
        <a href="#properties">Browse properties</a>
      </p>
    );
  const gallery = [h.photo, 13, 14, 15, 16];
  const ask = (view: boolean) =>
    show(
      <>
        <h2>{view ? "Request a viewing" : "Ask " + agentName()}</h2>
        <Inquiry property={id} view={view} />
      </>,
    );
  return (
    <>
      <div className="row split back">
        <a className="row" href={"#" + from}>
          <ArrowLeft />
          Back to{" "}
          {from.startsWith("shortlist")
            ? "shortlist"
            : from === "home"
              ? "home"
              : "properties"}
        </a>
        <Button
          click={async () => {
            try {
              await navigator.clipboard.writeText(url("home/" + id));
              notice("Link copied");
            } catch {
              show(
                <>
                  <h3>Share property</h3>
                  <LinkBox path={"home/" + id} />
                </>,
              );
            }
          }}
        >
          <Copy />
          Copy link
        </Button>
      </div>
      <section className="two detail">
        <div>
          <img
            className="cover"
            key={pic}
            src={photo(gallery[pic])}
            alt={pic ? rooms[pic - 1] : h.name}
          />
          <div className="thumbs">
            {gallery.map((n, i) => (
              <button key={n} aria-pressed={pic === i} onClick={() => set(i)}>
                <img src={photo(n)} alt={i ? rooms[i - 1] : "Exterior"} />
              </button>
            ))}
          </div>
          <small>Illustrative exterior and sample interiors</small>
        </div>
        <div>
          <Badge h={h} />
          <h1>{h.name}</h1>
          <p className="row">
            <MapPin />
            {h.town}, Nueva Ecija
          </p>
          <strong className="price">{money(h.price)}</strong>
          <Facts h={h} />
          <dl className="specs">
            <dt>Property</dt>
            <dd>
              {h.type} · {h.lot} m² lot · {h.parking} parking{" "}
              {h.parking === 1 ? "space" : "spaces"}
            </dd>
            <dt>Developer</dt>
            <dd>{db.developers[h.dev]}</dd>
            <dt>Amenities</dt>
            <dd>{h.amenities}</dd>
            <dt>Financing</dt>
            <dd>{h.finance}</dd>
            <dt>Flood history</dt>
            <dd>Ask {agentName()} to verify flood history.</dd>
          </dl>
          <small>
            {h.status === statuses[3] ? "Unverified" : "Demo status confirmed"}{" "}
            · Last checked {stamp(h.checked)}
          </small>
        </div>
        <div className="actions row">
          <button className="primary" onClick={() => ask(false)}>
            {bookable(h) ? "Ask " + agentName() : "Ask about alternatives"}
          </button>
          {bookable(h) && (
            <Button click={() => ask(true)}>
              <CalendarDays />
              Request a viewing
            </Button>
          )}
        </div>
      </section>
    </>
  );
}

export function Buyer({ page, id }: { page: string; id: string }) {
  if (page === "properties")
    return (
      <main className="wrap content catalog">
        <Catalog />
      </main>
    );
  if (page === "shortlist")
    return (
      <main className="wrap content">
        <div className="eyebrow">Compare homes</div>
        <h1>Your shortlist</h1>
        <p>Local edits stay in the same browser.</p>
        <Cards compare ids={[...new Set((id || "").split(","))].slice(0, 3)} />
      </main>
    );
  if (id)
    return (
      <main className="wrap content">
        <Detail key={id} id={id} />
      </main>
    );
  return <Landing />;
}
