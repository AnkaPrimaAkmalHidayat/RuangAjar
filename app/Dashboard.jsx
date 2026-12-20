"use client";
import React, {
  useState as use,
  useEffect as effect,
  useRef,
  useContext,
  createContext,
} from "react";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  FileCheck2,
  CalendarDays,
  ChartNoAxesColumn,
  MessageSquareText,
  Sparkles,
  Settings,
  Search,
  Bell,
  Moon,
  Sun,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Clock3,
  Calendar,
  CodeXml,
  ChartColumnBig,
  Layers3,
  PenLine,
  Database,
  Atom,
  ArrowDownWideNarrow,
  Menu,
  X,
  Plus,
  Upload,
  Paperclip,
  Check,
  CheckCheck,
  Trash2,
  UsersRound,
  Video,
  ShieldCheck,
  Download,
  BookOpenCheck,
  GraduationCap,
  Camera,
  LockKeyhole,
  Monitor,
  Maximize,
  Send,
  Compass,
  AlarmClock,
  FileText,
  PanelLeft,
  RefreshCw,
  ListChecks,
  LogIn,
  TriangleAlert,
} from "lucide-react";
import Exam from "./Exam";
const Ctx = createContext(null),
  ctx = () => useContext(Ctx);
const nav = [
  ["Beranda", LayoutDashboard],
  ["Kelas Saya", BookOpen],
  ["Tugas", ClipboardList],
  ["Ujian", FileCheck2],
  ["Kalender", CalendarDays],
  ["Nilai", ChartNoAxesColumn],
  ["Diskusi", MessageSquareText],
  ["Asisten AI", Sparkles],
  ["Pengaturan", Settings],
];
const icons = [CodeXml, ChartColumnBig, Layers3, PenLine, Database, Atom];
const pad = (n) => String(n).padStart(2, "0"),
  tz = "Asia/Jakarta",
  day = 86400000;
export const fmt = (n, opt = { day: "numeric", month: "short" }) =>
  new Date(n).toLocaleDateString("id-ID", { timeZone: tz, ...opt });
const iso = (n) => new Date(n + 25200000).toISOString().slice(0, 16),
  tm = (n) => iso(n).slice(11),
  mid = (n) => Math.floor((n + 25200000) / day) * day - 25200000;
const stamp = (n) => fmt(n) + " • " + tm(n) + " WIB",
  dt = (s) => Date.parse(s + ":00+07:00");

function Icon({ c }) {
  const I = icons[c.color];
  return (
    <span className={"tile tone" + c.color}>
      <I />
    </span>
  );
}
function Empty({ children }) {
  return <p className="empty">{children}</p>;
}
function Head({ title, children }) {
  return (
    <div className="flex spread head">
      <h2>{title}</h2>
      {children}
    </div>
  );
}
function Field({ label, ...props }) {
  return (
    <label>
      {label}
      <input required {...props} />
    </label>
  );
}
function File({ f }) {
  const { download } = ctx();
  return f ? (
    <button type="button" className="link attach" onClick={() => download(f)}>
      <Paperclip />
      {f.name}
      <Download />
    </button>
  ) : null;
}
function Picker({ c, all = false, onChange }) {
  const { r } = ctx();
  return (
    <select
      name="c"
      aria-label="Pilih kelas"
      required
      defaultValue={c}
      onChange={onChange}
    >
      {all && <option value="">Semua kelas</option>}
      {r.classes.map((x) => (
        <option value={x.id} key={x.id}>
          {x.name}
        </option>
      ))}
    </select>
  );
}
function Form({ op, extra = {}, children, label = "Simpan", after, process }) {
  const { act, busy } = ctx();
  return (
    <form
      onSubmit={async (ev) => {
        ev.preventDefault();
        const form = ev.currentTarget,
          fd = new FormData(form),
          fields = Object.fromEntries(fd),
          file = fields.file;
        delete fields.file;
        if (process && !process(fields, fd)) return;
        if (await act(op, { ...fields, ...extra }, file, after === undefined))
          after?.(form);
      }}
    >
      {children}
      <button disabled={busy} className="primary">
        {busy ? "Memproses…" : label}
      </button>
    </form>
  );
}
function FileInput() {
  return (
    <label className="drop">
      <Upload />
      Lampirkan berkas • maks. 10 MB
      <input type="file" name="file" />
    </label>
  );
}
function similarity(x, y) {
  const words = (s) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const grams = (s) => {
    const w = words(s);
    return new Set(w.slice(2).map((_, i) => w.slice(i, i + 3).join(" ")));
  };
  const a = grams(x),
    b = grams(y);
  return a.size && b.size
    ? Math.round(
        (200 * [...a].filter((k) => b.has(k)).length) / (a.size + b.size),
      )
    : 0;
}
const roles = (r, t = r.teacher) =>
  r.school ? (t ? "Guru" : "Siswa") : t ? "Dosen" : "Mahasiswa";
export default function Dashboard() {
  const [r, set] = use(null),
    [config, configSet] = use(null),
    [page, P] = use(0),
    [modal, M] = use(null),
    [menu, B] = use(false),
    [dark, D] = use(false),
    [toast, T] = use(""),
    [err, E] = use(""),
    [busy, W] = use(false),
    [exam, A] = use(null),
    [focus, F] = use(""),
    [tab, H] = use(0),
    [read, R] = use(""),
    [fail, G] = use("");
  const notice = useRef();
  const [grading, gradeView] = use(null);
  function review(task, u) {
    go(2, task.c);
    gradeView({ id: task.id, u });
  }
  function notify(msg) {
    T(msg);
    clearTimeout(notice.current);
    notice.current = setTimeout(() => T(""), 3700);
  }
  function open(kind, item = null) {
    if (kind === "Penilaian" && item) {
      review(item);
      return;
    }
    E("");
    M(kind ? { kind, item } : null);
    B(false);
  }
  function go(i, c = "") {
    if (exam) return;
    P(i);
    gradeView(null);
    F(c);
    H(0);
    open();
    window.scrollTo(0, 0);
  }
  async function call(op, params = {}, file, conf = config) {
    const data = { ...conf, op, ...params };
    if (file?.size > 10485760) throw Error("Ukuran maksimum 10 MB.");
    let body = JSON.stringify(data);
    if (file?.size) {
      body = new FormData();
      body.set("payload", JSON.stringify(data));
      body.set("file", file);
    }
    const res = await fetch("/api", {
      method: "POST",
      headers: { "x-ruang": "1" },
      body,
      cache: "no-store",
    });
    if (!res.ok) throw Error("Server tidak dapat dihubungi. Coba lagi.");
    if (op === "download" && !res.headers.get("content-type")?.includes("json"))
      return res.blob();
    const result = await res.json();
    if (result.error) throw Error(result.error);
    return result;
  }
  async function load(conf, action = "read", data = {}) {
    try {
      W(true);
      E("");
      G("");
      const out = await call(action, data, null, conf);
      if (out.pending) {
        E(
          "Permintaan terkirim. Tunggu persetujuan pengajar, lalu klik Gabung lagi.",
        );
        return;
      }
      const next = {
        code: out.state.code,
        teacher: out.state.teacher,
        school: out.state.school,
      };
      localStorage.raConfig = JSON.stringify(next);
      configSet(next);
      set(out.state);
      go(0);
      if (next.code) {
        const list = JSON.parse(localStorage.raList || "{}");
        list[next.code] = out.state.name;
        localStorage.raList = JSON.stringify(list);
      }
    } catch (e) {
      if (r) E(e.message);
      else G(e.message);
    } finally {
      W(false);
    }
  }
  async function act(op, data = {}, file, close = true) {
    try {
      W(true);
      E("");
      const out = await call(op, data, file);
      if (out.state) set(out.state);
      if (close) open();
      notify(
        {
          submit: "Tugas berhasil dikumpulkan",
          post: "Pesan terkirim",
          grade: "Nilai disimpan",
          exam: "Ujian diterbitkan",
          task: "Tugas diterbitkan",
          attend: "Presensi tercatat",
        }[op] || "Perubahan disimpan",
      );
      return true;
    } catch (e) {
      E(e.message);
      notify(e.message);
    } finally {
      W(false);
    }
  }
  async function download(f) {
    try {
      const blob = await call("download", { id: f.id });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = f.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } catch (e) {
      notify(e.message);
    }
  }
  effect(() => {
    load(JSON.parse(localStorage.raConfig || "{}"));
    D(localStorage.raDark === "1");
    R(localStorage.raRead || "");
  }, []);
  effect(() => {
    document.documentElement.dataset.dark = dark ? "yes" : "no";
  }, [dark]);
  effect(() => {
    function key(e) {
      if (exam) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open("Cari");
      }
      if (e.key === "Escape") {
        open();
        B(false);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [exam]);
  effect(() => {
    if (!config || exam || busy) return;
    let live = true;
    const id = setInterval(async () => {
      if (document.hidden) return;
      try {
        let out = await call("read");
        if (live) set(out.state);
      } catch {}
    }, 15000);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, [config, exam, busy]);
  if (!r)
    return (
      <div className="splash">
        <img width="54" src="/favicon.svg" />
        <h2>RuangAjar</h2>
        {fail ? (
          <>
            <p>{fail}</p>
            <button className="primary" onClick={() => load({})}>
              Buka ruang demo
            </button>
            <a href="/signin-with-chatgpt?return_to=%2F" target="_top">
              Masuk
            </a>
          </>
        ) : (
          <p>Menyiapkan ruang belajar…</p>
        )}
      </div>
    );
  const teacher = r.teacher,
    me = r.me,
    name = teacher ? r.classes[0]?.teacher || "Pengajar" : r.people[me].name;
  const course = (id) => r.classes.find((c) => c.id === id);
  const sub = (t) => r.submissions.find((x) => x.t === t.id);
  const done = (t) =>
    teacher
      ? r.submissions.filter((x) => x.t === t.id).length >=
          Object.values(r.people).filter((p) => p.ok).length &&
        Object.values(r.people).some((p) => p.ok)
      : !!sub(t);
  const tasks = [...r.tasks].sort((a, b) => a.due - b.due),
    pending = tasks.filter((t) => !done(t));
  const active = r.attempts.find((a) => !a.done && a.u === me);
  const toggle = () => {
    localStorage.raDark = dark ? "0" : "1";
    D(!dark);
  };
  const alerts = teacher
    ? [
        ...Object.values(r.people)
          .filter((x) => !x.ok)
          .map((x) => [x.name, "Meminta akses ruang", () => go(8)]),
        ...r.submissions
          .filter((x) => x.score == null)
          .map((x) => [
            r.people[x.u].name,
            course(r.tasks.find((t) => t.id === x.t).c).name +
              " • " +
              r.tasks.find((t) => t.id === x.t).title,
            () =>
              review(
                r.tasks.find((t) => t.id === x.t),
                x.u,
              ),
          ]),
      ]
    : [
        ...pending.map((t) => [
          t.title,
          "Tenggat " + stamp(t.due),
          () => open("Detail tugas", t),
        ]),
        ...r.exams
          .filter(
            (e) =>
              e.end > r.now && !r.attempts.some((a) => a.e === e.id && a.done),
          )
          .map((e) => [e.title, "Ujian • " + course(e.c).name, () => go(3)]),
      ];
  const labels = teacher
    ? [
        "Ruang mengajar",
        "Kelola kelas",
        "Koreksi tugas",
        "Kelola ujian",
        "Jadwal kelas",
        "Rekap nilai",
        "Diskusi",
        "Asisten AI",
        "Pengaturan",
      ]
    : nav.map((x) => x[0]);
  const badge = teacher
    ? r.submissions.filter((s) => s.score == null).length
    : pending.length;
  const signature = JSON.stringify(alerts.map((x) => x.slice(0, 2)));
  function links(i) {
    const [, I] = nav[i];
    const title = labels[i];
    return (
      <button
        key={i}
        className={"nav " + (page === i ? "sel " : "") + (i === 7 ? "ai" : "")}
        onClick={() => go(i)}
      >
        <I />
        {title}
        {i === 2 && badge > 0 && <b>{badge}</b>}
      </button>
    );
  }
  const context = {
    r,
    set,
    teacher,
    name,
    course,
    open,
    go,
    tasks,
    pending,
    sub,
    done,
    act,
    call,
    download,
    busy,
    err,
    notify,
    focus,
    F,
    tab,
    H,
    load,
    toggle,
    dark,
    config,
    A,
    alerts,
    review,
  };
  if (exam)
    return (
      <Exam
        {...{
          exam,
          call,
          me,
          person: r.people[me],
          set,
          exit: () => {
            A(null);
            open();
            P(3);
          },
        }}
      />
    );
  return (
    <Ctx.Provider value={context}>
      <div className="app">
        {menu && <div className="shade mobile" onClick={() => B(false)} />}
        <aside className={menu ? "show" : ""}>
          <button className="brand" onClick={() => go(0)}>
            <img src="/favicon.svg" alt="" />
            Ruang<span>Ajar</span>
          </button>
          <div className="cap">Menu utama</div>
          {[0, 1, 2, 3, 4, 5].map(links)}
          <div className="cap">Lainnya</div>
          {[6, 7].map(links)}
          <div className="sidefoot">
            {links(8)}
            <button className="space" onClick={() => open("Ruang belajar")}>
              <span className="mini">
                <GraduationCap />
              </span>
              <div>
                <strong>{r.code ? r.name : "Ruang Demo"}</strong>
                <small>{r.school ? "Sekolah" : "Perguruan Tinggi"}</small>
              </div>
              <ChevronDown />
            </button>
          </div>
        </aside>
        <div className="body">
          <header>
            <button
              className="icon mobile"
              aria-label="Buka menu"
              onClick={() => B(true)}
            >
              <Menu />
            </button>
            <h1>{labels[page]}</h1>
            <button
              aria-label="Cari tugas, kelas, ujian"
              className="search"
              onClick={() => open("Cari")}
            >
              <Search />
              <span>Cari tugas, kelas, ujian…</span>
              <kbd>Ctrl K</kbd>
            </button>
            <button
              className="icon theme"
              aria-label="Ubah tema"
              onClick={toggle}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="icon bell"
              aria-label="Notifikasi"
              onClick={() => {
                R(signature);
                localStorage.raRead = signature;
                open("Notifikasi");
              }}
            >
              <Bell />
              {alerts.length > 0 && signature !== read && <i />}
            </button>
            <button
              className="profile"
              onClick={() => open("Ruang belajar")}
              aria-label="Profil dan peran"
            >
              <img src="/avatar.svg" alt="" />
              <div>
                <strong>{name}</strong>
                <small>{roles(r)}</small>
              </div>
              <ChevronDown />
            </button>
          </header>
          <main>
            {active && (
              <button
                className="warning"
                onClick={() =>
                  open(
                    "Persiapan ujian",
                    r.exams.find((e) => e.id === active.e),
                  )
                }
              >
                Ujian sedang berlangsung. Lanjutkan ujian
              </button>
            )}
            {active ? (
              <section className="card">
                <Head title="Ujian aktif" />
                <p>
                  Akses materi dijeda sampai ujian selesai. Lanjutkan dari
                  browser tempat kamu memulai ujian.
                </p>
              </section>
            ) : teacher && page === 0 ? (
              <TeacherHome />
            ) : teacher && page === 2 ? (
              grading ? (
                <Marking
                  key={grading.id + grading.u}
                  t={r.tasks.find((x) => x.id === grading.id)}
                  startUser={grading.u}
                />
              ) : (
                <CourseWork />
              )
            ) : teacher && page === 5 ? (
              <CourseWork grades />
            ) : page === 0 ? (
              <div className="dashboard">
                <div className="stack">
                  <section className="welcome">
                    <div className="date">
                      <CalendarDays />
                      {fmt(r.now, {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                    <h2>
                      Halo, {name.split(" ")[0]}! <span>👋</span>
                    </h2>
                    <p>
                      {pending.length ? (
                        <>
                          Kamu punya <b>{pending.length} tugas</b> yang belum
                          selesai.
                        </>
                      ) : (
                        "Semua tugas sudah dikumpulkan."
                      )}
                    </p>
                  </section>
                  <Tasks home />
                  <Classes home />
                </div>
                <div className="stack rail">
                  <Agenda />
                  <Upcoming />
                </div>
              </div>
            ) : page === 1 ? (
              <Classes />
            ) : page === 2 ? (
              <Tasks />
            ) : page === 3 ? (
              <Exams />
            ) : page === 4 ? (
              <Agenda full />
            ) : page === 5 ? (
              <Grades />
            ) : page === 6 ? (
              <Discussion />
            ) : page === 7 ? (
              <Assistant />
            ) : (
              <Preferences />
            )}
          </main>
        </div>
        {modal && (
          <Dialog key={modal.kind + (modal.item?.id || "")} {...modal} />
        )}
        {toast && (
          <div role="status" className="toast">
            {toast}
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}
function Tasks({ home }) {
  const {
    r,
    open,
    go,
    tasks,
    teacher,
    tab,
    H,
    done,
    course,
    focus,
    F,
    sub,
    pending,
  } = ctx();
  const [sort, sortSet] = use("due");
  const selected = tasks.filter((t) => !focus || focus === t.c);
  const remaining = selected.filter((x) => !done(x)).length;
  const list = selected.filter((t) => +done(t) === tab);
  if (sort === "name") list.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "new") list.reverse();
  return (
    <section className="card tasks">
      <Head title={teacher ? "Pengumpulan Tugas" : "Tenggat Tugas"}>
        {home ? (
          <button
            className="link"
            onClick={() => {
              go(2);
              H(tab);
            }}
          >
            Lihat semua
          </button>
        ) : teacher ? (
          <button className="primary" onClick={() => open("Buat tugas")}>
            <Plus />
            Buat tugas
          </button>
        ) : (
          <Picker c={focus} all onChange={(e) => F(e.target.value)} />
        )}
      </Head>
      <div className="tabs">
        <button className={!tab ? "chosen" : ""} onClick={() => H(0)}>
          {teacher ? "Berlangsung" : "Belum selesai"} <b>{remaining}</b>
        </button>
        <button className={tab ? "chosen" : ""} onClick={() => H(1)}>
          {teacher ? "Lengkap" : "Dikumpulkan"}{" "}
          <b>{selected.length - remaining}</b>
        </button>
        <label className="order">
          <ArrowDownWideNarrow />
          <select
            aria-label="Urutkan tugas"
            value={sort}
            onChange={(e) => sortSet(e.target.value)}
          >
            <option value="due">Tenggat terdekat</option>
            <option value="new">Tenggat terjauh</option>
            <option value="name">Nama tugas</option>
          </select>
        </label>
      </div>
      {(home ? list.slice(0, 5) : list).map((t) => {
        const d = (mid(t.due) - mid(r.now)) / day,
          late = t.due < r.now,
          c = course(t.c);
        return (
          <button
            key={t.id}
            className="row task"
            onClick={() => open(teacher ? "Penilaian" : "Detail tugas", t)}
          >
            <Icon c={c} />
            <div className="grow">
              <strong>{t.title}</strong>
              <small>
                {c.name}
                {teacher
                  ? " • " +
                    r.submissions.filter((x) => x.t === t.id).length +
                    " terkumpul"
                  : ""}
              </small>
            </div>
            <div className="due">
              {tab ? (
                <span className="pill green">
                  <Check />{" "}
                  {teacher
                    ? "Lengkap"
                    : sub(t).score != null
                      ? "Nilai " + sub(t).score
                      : "Terkirim"}
                </span>
              ) : (
                <span
                  className={
                    "pill " +
                    (late || d === 0 ? "red" : d === 1 ? "orange" : "blue")
                  }
                >
                  <Clock3 />
                  {late
                    ? "Terlambat"
                    : d === 0
                      ? "Hari ini"
                      : d === 1
                        ? "Besok"
                        : d + " hari lagi"}
                </span>
              )}
              <small>{stamp(t.due)}</small>
            </div>
            <ChevronRight className="go" />
          </button>
        );
      })}
      {!list.length && (
        <Empty>
          {tab ? "Belum ada pengumpulan." : "Tidak ada tugas tertunda."}
        </Empty>
      )}
    </section>
  );
}
function Agenda({ full = false }) {
  const { r, teacher, course, open, go } = ctx();
  const [date, Z] = use(mid(r.now)),
    [month, Y] = use(iso(r.now).slice(0, 7));
  const first = dt(month + "-01T00:00"),
    leading = (new Date(first + 25200000).getUTCDay() + 6) % 7;
  const end = new Date(
    Date.UTC(+month.slice(0, 4), +month.slice(5), 0),
  ).getUTCDate();
  const days = Array.from(
    { length: Math.ceil((leading + end) / 7) * 7 },
    (_, i) => first + (i - leading) * day,
  );
  function step(n) {
    Y(iso(first + (n > 0 ? 32 : -2) * day).slice(0, 7));
  }
  const sessions = r.sessions
    .filter((x) => mid(x.start) === date)
    .sort((a, b) => a.start - b.start);
  const items = [...r.tasks, ...r.exams].filter(
    (t) => mid(t.due || t.start) === date,
  );
  return (
    <div className={full ? "calendarpage" : "stack"}>
      <section className="card calendar">
        <Head title={fmt(first, { month: "long", year: "numeric" })}>
          <div className="flex">
            <button
              className="icon"
              aria-label="Bulan sebelumnya"
              onClick={() => step(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              className="icon"
              aria-label="Bulan berikutnya"
              onClick={() => step(1)}
            >
              <ChevronRight />
            </button>
          </div>
        </Head>
        <div className="week">
          {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => (
            <small key={d}>{d}</small>
          ))}
          {days.map((d) => (
            <button
              key={d}
              className={
                (date === d ? "selected " : d === mid(r.now) ? "today " : "") +
                (iso(d).slice(0, 7) !== month ? "faint" : "")
              }
              onClick={() => {
                Z(d);
                Y(iso(d).slice(0, 7));
              }}
            >
              {+iso(d).slice(8, 10)}
              <span>
                {r.tasks.some((x) => mid(x.due) === d) && <i />}
                {r.sessions.some((x) => mid(x.start) === d) && (
                  <i className="teal" />
                )}
                {r.exams.some((x) => mid(x.start) === d) && (
                  <i className="purple" />
                )}
              </span>
            </button>
          ))}
        </div>
        {full && (
          <div className="flex legend">
            <i />
            Tugas <i />
            Kelas <i className="purple" />
            Ujian
          </div>
        )}
      </section>
      <section className="card schedule">
        <Head
          title={
            date === mid(r.now) ? "Jadwal Hari Ini" : "Jadwal " + fmt(date)
          }
        >
          {full ? (
            teacher && (
              <button
                className="primary"
                onClick={() => open("Jadwalkan kelas")}
              >
                <Plus />
                Jadwal
              </button>
            )
          ) : (
            <button
              className="icon"
              aria-label="Buka kalender"
              onClick={() => go(4)}
            >
              <CalendarDays />
            </button>
          )}
        </Head>
        {sessions.map((s) => {
          const c = course(s.c);
          return (
            <button
              className="row"
              key={s.id}
              onClick={() => open("Jadwal kelas", s)}
            >
              <div className="time">
                {tm(s.start)}
                <small>{tm(s.start + s.minutes * 60000)}</small>
              </div>
              <div className={"border tone" + c.color}>
                <strong>{c.name}</strong>
                <small>
                  {s.link ? "Kelas online" : s.title} • {c.teacher}
                </small>
              </div>
            </button>
          );
        })}
        {!sessions.length && <Empty>Tidak ada kelas terjadwal.</Empty>}
        {(full || date !== mid(r.now)) &&
          items.map((t) => (
            <button
              className="row"
              key={t.id}
              onClick={() =>
                t.due ? open(teacher ? "Penilaian" : "Detail tugas", t) : go(3)
              }
            >
              <Clock3 />
              <div>
                <strong>{t.title}</strong>
                <small>
                  {t.due ? "Tenggat tugas" : "Ujian"} • {tm(t.due || t.start)}
                </small>
              </div>
            </button>
          ))}
      </section>
    </div>
  );
}
function Upcoming() {
  const { r, go } = ctx();
  const e = r.exams
    .filter(
      (e) =>
        e.end > r.now &&
        !r.attempts.find((a) => a.e === e.id && a.done && a.u === r.me),
    )
    .sort((a, b) => a.start - b.start)[0];
  return e ? (
    <section className="card">
      <Head title="Ujian Terdekat" />
      <button className="row" onClick={() => go(3)}>
        <span className="tile tone0">
          <FileCheck2 />
        </span>
        <div>
          <strong>{e.title}</strong>
          <small>
            {e.start < r.now ? "Sudah dibuka" : stamp(e.start)} • {e.minutes}{" "}
            menit
          </small>
        </div>
      </button>
    </section>
  ) : null;
}
function Classes({ home }) {
  const { r, focus, F, teacher, open, go, tasks, done } = ctx();
  const c = r.classes.find((x) => x.id === focus);
  if (c && !home)
    return (
      <div className="stack">
        <section className="card">
          <Head title={c.name}>
            <button className="link" onClick={() => F("")}>
              Semua kelas
            </button>
          </Head>
          <p>{c.teacher}</p>
          <div className="flex wrap">
            <button className="secondary" onClick={() => go(2, c.id)}>
              {teacher ? "Koreksi tugas" : "Tugas kelas"}
            </button>
            <button className="secondary" onClick={() => go(6, c.id)}>
              Diskusi
            </button>
            {teacher && (
              <>
                <button
                  className="primary"
                  onClick={() => open("Tambah materi", c)}
                >
                  Tambah materi
                </button>
                <button
                  className="primary"
                  onClick={() => open("Buat tugas", c)}
                >
                  Buat tugas
                </button>
              </>
            )}
          </div>
        </section>
        <section className="card">
          <Head title="Materi belajar" />
          {r.materials
            .filter((m) => m.c === c.id)
            .map((m) => (
              <article key={m.id}>
                <strong>{m.title}</strong>
                <p className="pre">{m.body}</p>
                <File f={m.file} />
              </article>
            ))}
          {!r.materials.some((m) => m.c === c.id) && (
            <Empty>Belum ada materi.</Empty>
          )}
        </section>
        <section className="card">
          <Head title="Pertemuan dan presensi" />
          {r.sessions
            .filter((s) => s.c === c.id)
            .map((s) => (
              <button
                className="row"
                key={s.id}
                onClick={() => open("Jadwal kelas", s)}
              >
                <CalendarDays />
                <div>
                  <strong>{s.title}</strong>
                  <small>{stamp(s.start)}</small>
                </div>
              </button>
            ))}
        </section>
      </div>
    );
  return (
    <div>
      <Head title={home ? "Kelas Saya" : "Daftar Kelas"}>
        {home ? (
          <button className="link" onClick={() => go(1)}>
            Lihat semua
          </button>
        ) : (
          teacher && (
            <button className="primary" onClick={() => open("Tambah kelas")}>
              <Plus />
              Tambah kelas
            </button>
          )
        )}
      </Head>
      <div className="classes">
        {r.classes.slice(0, home ? 3 : undefined).map((c) => {
          const list = tasks.filter((x) => x.c === c.id),
            n = list.filter(done).length;
          return (
            <button
              key={c.id}
              className={"course tone" + c.color}
              onClick={() => go(1, c.id)}
            >
              <div className="art">
                <Icon c={c} />
              </div>
              <div className="description">
                <strong>{c.name}</strong>
                <small>{c.teacher}</small>
                <progress max={list.length || 1} value={n} />
                <small>
                  {n} dari {list.length} tugas selesai
                </small>
              </div>
            </button>
          );
        })}
      </div>
      {!r.classes.length && <Empty>Belum ada kelas.</Empty>}
    </div>
  );
}
function Discussion() {
  const { r, focus, F } = ctx(),
    c = focus || r.classes[0]?.id;
  if (!c) return <Empty>Belum ada kelas.</Empty>;
  const posts = r.posts.filter((p) => p.c === c);
  return (
    <section className="card">
      <Head title="Forum kelas">
        <Picker c={c} onChange={(e) => F(e.target.value)} />
      </Head>
      <Form
        op="post"
        label="Kirim pesan"
        extra={{ c }}
        after={(form) => form.reset()}
      >
        <textarea
          placeholder="Tulis pertanyaan atau bagikan pendapat…"
          name="body"
          required
          maxLength="1500"
        />
      </Form>
      {posts.map((p) => (
        <article key={p.id}>
          <strong>
            {p.name} {p.teacher ? "• Pengajar" : ""}
          </strong>
          <small>{stamp(p.at)}</small>
          <p className="pre">{p.body}</p>
        </article>
      ))}
      {!posts.length && <Empty>Mulai diskusi pertama di kelas ini.</Empty>}
    </section>
  );
}
function Grades() {
  const { r, teacher, course, open } = ctx();
  const list = [
    ...r.submissions.map((s) => ({
      ...s,
      item: r.tasks.find((x) => x.id === s.t),
    })),
    ...r.attempts
      .filter((x) => x.done)
      .map((a) => ({ ...a, item: r.exams.find((x) => x.id === a.e) })),
  ];
  const scored = list.filter((x) => x.score != null);
  function report() {
    const csv = [
      ["Peserta", "Identitas", "Kelas", "Judul", "Nilai", "Umpan balik"],
      ...list.map((s) => [
        r.people[s.u].name,
        r.people[s.u].number,
        course(s.item.c).name,
        s.item.title,
        s.score ?? "",
        s.feedback || "",
      ]),
    ]
      .map((row) =>
        row
          .map(
            (x) =>
              '"' +
              String(x)
                .replace(/^[\s=+@-]/, "'$&")
                .replaceAll('"', '""') +
              '"',
          )
          .join(";"),
      )
      .join("\r\n");
    const link = document.createElement("a");
    link.download = "Laporan-RuangAjar.csv";
    link.href = URL.createObjectURL(
      new Blob(["\ufeff" + csv], { type: "text/csv" }),
    );
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }
  return (
    <div className="stack">
      <section className="card">
        <Head title="Laporan nilai">
          <button className="secondary" onClick={report}>
            <Download />
            Unduh CSV
          </button>
        </Head>
        <p>
          Rata-rata {teacher ? "kelas" : "saya"}{" "}
          <b>
            {scored.length
              ? (
                  scored.reduce((a, b) => a + b.score, 0) / scored.length
                ).toFixed(1)
              : "–"}
          </b>{" "}
          • {scored.length} dinilai • {list.length - scored.length} menunggu
        </p>
        {r.classes.map((c) => {
          const arr = scored.filter((s) => s.item.c === c.id);
          const n = Math.round(
            arr.reduce((n, s) => n + s.score, 0) / arr.length,
          );
          return arr.length ? (
            <div className="stat" key={c.id}>
              <strong>{c.name}</strong>
              <progress value={n} max={100} />
              <b>{n}</b>
            </div>
          ) : null;
        })}
      </section>
      <section className="card">
        <Head title="Rincian hasil" />
        {list.map((s) => (
          <article key={s.item.id + s.u}>
            <Head title={s.item.title}>
              <b className="pill blue">{s.score ?? "Belum dinilai"}</b>
            </Head>
            <small>
              {teacher ? r.people[s.u].name + " • " : ""}
              {course(s.item.c).name}
            </small>
            {s.feedback && <p>{s.feedback}</p>}
            {s.t && (
              <button
                className="link"
                onClick={() =>
                  open(teacher ? "Penilaian" : "Detail tugas", s.item)
                }
              >
                Lihat jawaban
              </button>
            )}
          </article>
        ))}
        {!list.length && <Empty>Belum ada hasil.</Empty>}
      </section>
    </div>
  );
}
function Preferences() {
  const { r, teacher, open, toggle, dark, act, load, config, notify } = ctx();
  return (
    <div className="stack">
      <section className="card">
        <Head title={r.name}>
          <button className="link" onClick={() => open("Ruang belajar")}>
            Ganti ruang
          </button>
        </Head>
        <p>
          {roles(r)} • {r.school ? "Sekolah" : "Perguruan Tinggi"} • WIB
        </p>
        {!r.code ? (
          <button
            className="primary"
            onClick={() => load({ ...config, teacher: !teacher })}
          >
            Coba sebagai {roles(r, !teacher)}
          </button>
        ) : (
          teacher && (
            <>
              <p>
                Bagikan kode ruang kepada peserta yang sudah memiliki akses
                situs.
              </p>
              <button
                className="secondary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(r.code);
                    notify("Kode disalin");
                  } catch {
                    notify("Salin manual kode di layar");
                  }
                }}
              >
                {r.code} • Salin
              </button>
            </>
          )
        )}
        <button className="row" onClick={toggle}>
          <Moon />
          Mode gelap {dark ? "aktif" : "nonaktif"}
        </button>
      </section>
      {teacher && (
        <section className="card">
          <Head title="Peserta">
            <button
              className="icon"
              aria-label="Perbarui"
              onClick={() => load(config)}
            >
              <RefreshCw />
            </button>
          </Head>
          {Object.entries(r.people).map(([u, p]) => (
            <div className="row" key={u}>
              <div className="grow">
                <strong>{p.name}</strong>
                <small>{p.number}</small>
              </div>
              {p.ok ? (
                "Aktif"
              ) : (
                <button
                  className="primary"
                  onClick={() => act("approve", { u })}
                >
                  Setujui
                </button>
              )}
            </div>
          ))}
          <p>
            Periksa nomor induk dan nama sesuai daftar resmi sebelum menyetujui
            akses.
          </p>
        </section>
      )}
    </div>
  );
}
function Assistant() {
  const { r, course, pending, go } = ctx();
  const [messages, L] = use([]),
    [waiting, W] = use(false);
  async function ask(q) {
    W(true);
    const docs = r.materials.map((x) => ({
        title: course(x.c).name + " • " + x.title,
        body: x.body,
      })),
      words = q.toLowerCase().match(/[\p{L}\d]{3,}/gu) || [];
    const matches = docs
      .map((x) => ({
        ...x,
        count: words.filter((w) => (x.title + x.body).toLowerCase().includes(w))
          .length,
      }))
      .filter((x) => x.count)
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);
    let answer = "";
    if (/tugas|tenggat|jadwal|rencana/i.test(q))
      answer =
        pending
          .slice(0, 6)
          .map(
            (t, i) =>
              i + 1 + ". " + t.title + " — " + stamp(t.due) + "\n" + t.body,
          )
          .join("\n\n") || "Semua tugas selesai.";
    else if (matches.length)
      answer = matches.map((x) => x.title + "\n" + x.body).join("\n\n");
    else
      answer =
        "Materi terkait belum ditemukan. Gunakan kata kunci dari kelas atau tanyakan di forum.";
    let ai = false;
    try {
      const model = window.LanguageModel;
      if (
        model &&
        (await model.availability({ languages: ["id"] })) === "available"
      ) {
        const session = await model.create();
        answer = await session.prompt(
          "Bantu belajar dalam bahasa Indonesia. Berikan petunjuk tanpa mengerjakan tugas untuk peserta. Berdasarkan catatan kelas berikut: " +
            answer.slice(0, 5000) +
            "\nPertanyaan: " +
            q,
        );
        session.destroy();
        ai = true;
      }
    } catch {}
    L((x) => [{ q, answer, ai }, ...x]);
    W(false);
  }
  return (
    <section className="card">
      <Head title="Asisten belajar">
        <Sparkles />
      </Head>
      <p>
        AI lokal digunakan jika model bahasa sudah tersedia di browser. Jika
        tidak, asisten menampilkan materi terkait atau urutan tenggat.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(e.target.q.value);
          e.target.reset();
        }}
      >
        <Field
          name="q"
          label="Apa yang ingin kamu pelajari?"
          placeholder="Contoh: Apa itu median?"
          maxLength={300}
        />
        <div className="flex wrap">
          <button className="primary" disabled={waiting}>
            <Send />
            Tanya
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => ask("Rencana tugas")}
          >
            Susun tugas saya
          </button>
          <button type="button" className="link" onClick={() => go(6)}>
            Buka forum
          </button>
        </div>
      </form>
      {waiting && <p>Menyiapkan jawaban…</p>}
      {messages.map((x, i) => (
        <article key={i}>
          <strong>{x.q}</strong>
          <small>
            {x.ai ? "AI lokal • Periksa kembali jawaban" : "Dari ruang belajar"}
          </small>
          <p className="pre">{x.answer}</p>
        </article>
      ))}
    </section>
  );
}
function Exams() {
  const { r, teacher, course, open, go } = ctx();
  return (
    <div className="stack">
      <section className="card">
        <Head title="Daftar Ujian">
          {teacher && (
            <button className="primary" onClick={() => open("Buat ujian")}>
              <Plus />
              Buat ujian
            </button>
          )}
        </Head>
        {r.exams.map((e) => {
          const a = r.attempts.find((x) => x.e === e.id),
            status = a?.done
              ? "Nilai " + a.score
              : a?.locked
                ? "Terkunci"
                : a
                  ? "Lanjutkan"
                  : r.now < e.start
                    ? "Terjadwal"
                    : r.now >= e.end
                      ? "Ditutup"
                      : "Mulai ujian";
          return (
            <article key={e.id}>
              <div className="flex wrap">
                <Icon c={course(e.c)} />
                <div className="grow">
                  <strong>{e.title}</strong>
                  <small>
                    {course(e.c).name} • {e.count} soal • {e.minutes} menit
                  </small>
                </div>
                <button
                  className="primary"
                  disabled={
                    !teacher && !["Lanjutkan", "Mulai ujian"].includes(status)
                  }
                  onClick={() =>
                    open(teacher ? "Pengawasan ujian" : "Persiapan ujian", e)
                  }
                >
                  {teacher ? "Pantau ujian" : status}
                </button>
              </div>
              <p>
                {stamp(e.start)} – {stamp(e.end)}
              </p>
              <div className="flex wrap">
                <span className="pill blue">
                  <ShieldCheck />
                  {e.seb ? "Wajib SEB" : "Layar penuh"}
                </span>
                {e.cam && (
                  <span className="pill orange">
                    <Camera />
                    Kamera wajib
                  </span>
                )}
                {teacher && e.token && (
                  <span>
                    Token <b>{e.token}</b>
                  </span>
                )}
              </div>
            </article>
          );
        })}
        {!r.exams.length && <Empty>Belum ada ujian.</Empty>}
      </section>
      {teacher && (
        <section className="card">
          <Head title="Bank soal" />
          {r.exams.map((e) => (
            <details key={e.id}>
              <summary>
                {e.title} • {e.count} soal
              </summary>
              {e.qs.map((q, i) => (
                <p key={i}>
                  {q.q} <b>{q.opts[q.correct]}</b>
                </p>
              ))}
              <button className="link" onClick={() => open("Buat ujian", e)}>
                Gunakan kembali
              </button>
            </details>
          ))}
        </section>
      )}
    </div>
  );
}
function NewExam({ item }) {
  const { r } = ctx(),
    [qs, Q] = use(item?.qs || [{ q: "", opts: ["", "", "", ""], correct: 0 }]),
    [seb, K] = use(false);
  return (
    <Form
      op="exam"
      label="Terbitkan ujian"
      process={(b) => {
        b.qs = qs;
        b.start = dt(b.start);
        b.end = dt(b.end);
        return true;
      }}
    >
      <Picker c={item?.c} />
      <Field label="Judul ujian" name="title" />
      <div className="pair">
        <Field
          label="Buka (WIB)"
          name="start"
          type="datetime-local"
          defaultValue={iso(r.now)}
        />
        <Field
          label="Tutup (WIB)"
          name="end"
          type="datetime-local"
          defaultValue={iso(r.now + day)}
        />
      </div>
      <div className="pair">
        <Field
          type="number"
          min="1"
          max="300"
          name="minutes"
          label="Durasi (menit)"
          defaultValue="60"
        />
        <Field label="Token peserta" name="token" maxLength="40" />
      </div>
      <div className="info">
        <strong>Pengamanan ujian</strong>
        <p>
          Soal dan opsi diacak. Satu sesi browser per peserta. Perpindahan tab,
          keluar layar penuh, dan upaya salin-tempel dicatat.
        </p>
        <Field
          type="number"
          label="Kunci setelah jumlah pelanggaran"
          min="1"
          max="10"
          defaultValue="3"
          name="limit"
        />
        <label className="check">
          <input type="checkbox" name="cam" />
          Wajibkan pengawasan kamera
        </label>
        <label className="check">
          <input
            type="checkbox"
            name="seb"
            checked={seb}
            onChange={(e) => K(e.target.checked)}
          />
          Wajibkan Safe Exam Browser
        </label>
        {seb && (
          <>
            <Field
              name="key"
              label="Config Key dari SEB"
              pattern="[a-fA-F0-9]{64}"
            />
            <p>
              Gunakan {location.origin}/ sebagai URL awal. Bagikan konfigurasi
              .seb secara terpisah. Aktifkan pengiriman Config Key atau gunakan
              SEB dengan JavaScript API.
            </p>
          </>
        )}
      </div>
      <Head title="Soal pilihan ganda" />
      <small>Tandai jawaban benar pada setiap soal.</small>
      {qs.map((q, i) => {
        const change = (data) =>
          Q(qs.map((x, j) => (i === j ? { ...x, ...data } : x)));
        return (
          <article key={i}>
            <Head title={"Soal " + (i + 1)}>
              {qs.length > 1 && (
                <button
                  type="button"
                  className="icon"
                  onClick={() => Q(qs.filter((_, j) => j !== i))}
                >
                  <Trash2 />
                </button>
              )}
            </Head>
            <textarea
              required
              placeholder="Pertanyaan"
              value={q.q}
              onChange={(e) => change({ q: e.target.value })}
            />
            {q.opts.map((o, j) => (
              <div className="choice" key={j}>
                <input
                  aria-label={"Jawaban benar " + (j + 1)}
                  type="radio"
                  checked={j === +q.correct}
                  onChange={() => change({ correct: j })}
                />
                <input
                  required
                  value={o}
                  placeholder={"Opsi " + (j + 1)}
                  onChange={(e) =>
                    change({
                      opts: q.opts.map((v, k) =>
                        j === k ? e.target.value : v,
                      ),
                    })
                  }
                />
              </div>
            ))}
          </article>
        );
      })}
      <button
        type="button"
        className="secondary"
        onClick={() =>
          Q([...qs, { q: "", opts: ["", "", "", ""], correct: 0 }])
        }
      >
        <Plus />
        Tambah soal
      </button>
    </Form>
  );
}
function MonitorExam({ item }) {
  const { r, set, call, act } = ctx(),
    [pics, V] = use({}),
    [offline, U] = use(false);
  effect(() => {
    let live = true;
    async function poll() {
      try {
        const x = await call(item.cam ? "monitor" : "read", { id: item.id });
        if (live) {
          V(x.frames || {});
          set(x.state);
          U(false);
        }
      } catch {
        if (live) {
          U(true);
          V({});
        }
      }
    }
    poll();
    const id = setInterval(poll, 4000);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, []);
  const list = r.attempts.filter((a) => a.e === item.id);
  return (
    <>
      <strong>{item.title}</strong>
      <p>
        {offline
          ? "Koneksi terputus"
          : list.length + " peserta • Diperbarui setiap 4 detik"}
      </p>
      {list.map((a) => (
        <article key={a.u}>
          <Head title={r.people[a.u].name}>
            {!a.done && (
              <button
                className="secondary"
                onClick={() =>
                  act(
                    a.locked ? "unlock" : "lock",
                    { id: item.id, u: a.u },
                    null,
                    false,
                  )
                }
              >
                {a.locked ? "Buka kunci" : "Kunci"}
              </button>
            )}
          </Head>
          <small>
            {r.people[a.u].number} •{" "}
            {a.done
              ? "Selesai • Nilai " + a.score
              : a.locked
                ? "Terkunci"
                : r.now - a.seen > 20000
                  ? "Koneksi terputus"
                  : "Aktif"}{" "}
            • {a.log.length} catatan
          </small>
          {item.cam &&
            !a.done &&
            (pics[a.u] ? (
              <img className="frame" src={pics[a.u]} alt="Kamera peserta" />
            ) : (
              <p>Gambar kamera belum tersedia.</p>
            ))}
          {a.log.map((x, i) => (
            <p key={i}>
              {tm(x.at)} • {x.body}
            </p>
          ))}
        </article>
      ))}
      {!list.length && <Empty>Menunggu peserta memulai ujian.</Empty>}
    </>
  );
}
function Dialog({ kind: k, item: t }) {
  const { r, open, teacher, course, err, go, sub, A, act, alerts } = ctx();
  const close = () => open();
  const isTask = k === "Buat tugas",
    isSession = k === "Jadwalkan kelas",
    s = k === "Detail tugas" && sub(t),
    over = s?.score != null || (t?.due < r.now && !t?.late);
  const dialog = useRef();
  effect(() => {
    dialog.current.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="inside">
        <div className="dialogtop">
          <h2>{k}</h2>
          <button className="icon" aria-label="Tutup" onClick={close}>
            <X />
          </button>
        </div>
        {k === "Ruang belajar" ? (
          <Spaces />
        ) : k === "Cari" ? (
          <SearchBox />
        ) : k === "Notifikasi" ? (
          alerts.length ? (
            alerts.map(([a, b, run], i) => (
              <button className="row" key={i} onClick={run}>
                <Bell />
                <div>
                  <strong>{a}</strong>
                  <small>{b}</small>
                </div>
              </button>
            ))
          ) : (
            <Empty>Belum ada notifikasi.</Empty>
          )
        ) : k === "Detail tugas" ? (
          <>
            <div className="flex">
              <Icon c={course(t.c)} />
              <div>
                <strong>{t.title}</strong>
                <small>{course(t.c).name}</small>
              </div>
            </div>
            <p>
              <b>Tenggat {stamp(t.due)}</b>
              {t.late ? " • Terlambat diperbolehkan" : ""}
            </p>
            <p className="pre">{t.body}</p>
            <File f={t.file} />
            <p>Kriteria • {t.rubric.join(", ")}</p>
            {
              <>
                {s && (
                  <div className="info">
                    <strong>Terkirim • {stamp(s.at)}</strong>
                    <p className="pre">{s.body}</p>
                    <File f={s.file} />
                    {s.score != null && (
                      <>
                        <h2>Nilai {s.score}/100</h2>
                        {s.points?.map((n, i) => (
                          <p key={i}>
                            {t.rubric[i]} • {n}
                          </p>
                        ))}
                        <p>{s.feedback}</p>
                      </>
                    )}
                  </div>
                )}
                {!over ? (
                  <Form
                    op="submit"
                    extra={{ id: t.id }}
                    label={s ? "Perbarui jawaban" : "Kumpulkan tugas"}
                  >
                    <label>
                      Jawaban kamu
                      <textarea
                        name="body"
                        defaultValue={s?.body}
                        placeholder="Tulis jawaban atau lampirkan berkas…"
                        maxLength={8000}
                      />
                    </label>
                    <FileInput />
                    {s?.file && (
                      <label className="check">
                        <input type="checkbox" name="remove" />
                        Hapus lampiran lama
                      </label>
                    )}
                  </Form>
                ) : !s ? (
                  <p className="warning">
                    Tenggat sudah lewat. Pengumpulan ditutup.
                  </p>
                ) : null}
              </>
            }
          </>
        ) : k === "Tambah kelas" ? (
          <Form op="class">
            <Field label="Nama kelas" name="title" />
            <Field label="Nama pengajar" name="name" />
          </Form>
        ) : isTask || isSession || k === "Tambah materi" ? (
          r.classes.length ? (
            <Form
              op={isSession ? "session" : isTask ? "task" : "material"}
              process={(b) => {
                if (b.due) b.due = dt(b.due);
                if (b.start) b.start = dt(b.start);
                return true;
              }}
              label="Terbitkan"
            >
              <Picker c={t?.id} />
              <Field name="title" label="Judul" />
              {isSession ? (
                <>
                  <Field
                    name="start"
                    label="Mulai (WIB)"
                    type="datetime-local"
                    defaultValue={iso(r.now)}
                  />
                  <Field
                    label="Durasi (menit)"
                    name="minutes"
                    type="number"
                    min="1"
                    defaultValue="90"
                  />
                  <Field
                    label="Tautan kelas online (opsional)"
                    name="link"
                    type="url"
                    placeholder="https://"
                    required={false}
                  />
                </>
              ) : (
                <>
                  <label>
                    {isTask ? "Instruksi" : "Isi materi"}
                    <textarea name="body" required />
                  </label>
                  <FileInput />
                  {isTask && (
                    <>
                      <Field
                        type="datetime-local"
                        label="Tenggat (WIB)"
                        name="due"
                        defaultValue={iso(r.now + day)}
                      />
                      <Field
                        label="Kriteria penilaian (pisahkan dengan koma)"
                        name="rubric"
                        defaultValue="Ketepatan, Kelengkapan, Penyajian"
                      />
                      <label className="check">
                        <input type="checkbox" name="late" />
                        Terima jawaban terlambat
                      </label>
                    </>
                  )}
                </>
              )}
            </Form>
          ) : (
            <button className="primary" onClick={() => open("Tambah kelas")}>
              Buat kelas terlebih dahulu
            </button>
          )
        ) : k === "Jadwal kelas" ? (
          <>
            <strong>
              {course(t.c).name} • {t.title}
            </strong>
            <p>
              {stamp(t.start)} – {tm(t.start + t.minutes * 60000)} WIB
            </p>
            {t.link && (
              <a
                href={t.link}
                target="_blank"
                rel="noreferrer"
                className="primary"
              >
                <Video />
                Masuk kelas online
              </a>
            )}
            {teacher ? (
              <>
                <p>{t.present.length} peserta hadir</p>
                {t.present.map((u) => (
                  <p key={u}>{r.people[u].name}</p>
                ))}
              </>
            ) : t.present.includes(r.me) ? (
              <p>Presensi tercatat.</p>
            ) : r.now >= t.start && r.now < t.start + t.minutes * 60000 ? (
              <button
                className="secondary"
                onClick={() => act("attend", { id: t.id })}
              >
                Isi presensi
              </button>
            ) : (
              <p>Presensi dibuka selama kelas berlangsung.</p>
            )}
            <button className="link" onClick={() => go(1, t.c)}>
              Buka kelas
            </button>
          </>
        ) : k === "Buat ujian" ? (
          r.classes.length ? (
            <NewExam item={t} />
          ) : (
            <button className="primary" onClick={() => open("Tambah kelas")}>
              Buat kelas terlebih dahulu
            </button>
          )
        ) : k === "Pengawasan ujian" ? (
          <MonitorExam item={t} />
        ) : k === "Persiapan ujian" ? (
          <>
            <strong>
              {t.title} • {t.minutes} menit
            </strong>
            <p>
              Jawaban terakhir yang tersimpan dinilai otomatis saat waktu habis.
              Gunakan satu browser. Soal dan opsi diacak.
            </p>
            <p>
              Keluar dari layar penuh, berpindah tab, dan upaya salin-tempel
              akan dicatat. Setelah {t.limit} pelanggaran, sesi terkunci sampai
              pengajar membukanya. Waktu tetap berjalan.
            </p>
            {t.cam && (
              <p>
                Kamera diwajibkan oleh pengajar. Persetujuan akan diminta di
                langkah berikutnya.
              </p>
            )}
            {t.seb && (
              <p>
                Wajib menggunakan Safe Exam Browser dengan konfigurasi pengajar.
              </p>
            )}
            <button
              className="primary"
              onClick={() =>
                A({ ...t, resume: r.attempts.some((x) => x.e === t.id) })
              }
            >
              Periksa kesiapan
            </button>
          </>
        ) : null}
        {err && (
          <p role="alert" className="warning">
            {err}
          </p>
        )}
      </div>
    </dialog>
  );
}
function Spaces() {
  const { r, config, load, busy, name } = ctx();
  const [mode, M] = use(""),
    [school, K] = use(r.school);
  return (
    <>
      <div className="flex">
        <img className="avatar" src="/avatar.svg" alt="" />
        <div>
          <strong>{name}</strong>
          <small>
            {roles(r)} • {r.name}
          </small>
        </div>
      </div>
      <article>
        <strong>Coba ruang demo</strong>
        <div className="flex wrap">
          <button
            onClick={() => K(false)}
            className={!school ? "primary" : "secondary"}
          >
            Perguruan Tinggi
          </button>
          <button
            onClick={() => K(true)}
            className={school ? "primary" : "secondary"}
          >
            Sekolah
          </button>
        </div>
        <div className="pair">
          {[false, true].map((t) => (
            <button
              className="secondary"
              key={String(t)}
              disabled={busy}
              onClick={() => load({ school, teacher: t })}
            >
              <GraduationCap />
              {roles({ school }, t)}
            </button>
          ))}
        </div>
      </article>
      {Object.entries(JSON.parse(localStorage.raList || "{}")).map(
        ([code, n]) => (
          <button key={code} className="row" onClick={() => load({ code })}>
            <BookOpen />
            {n}
          </button>
        ),
      )}
      <div className="pair">
        <button className="secondary" onClick={() => M("create")}>
          <Plus />
          Buat ruang
        </button>
        <button className="secondary" onClick={() => M("join")}>
          <LogIn />
          Gabung
        </button>
      </div>
      {mode && (
        <form
          key={mode}
          onSubmit={(ev) => {
            ev.preventDefault();
            const b = Object.fromEntries(new FormData(ev.target));
            load({ code: b.code || "", school: b.level === "s" }, mode, b);
          }}
        >
          {mode === "create" ? (
            <>
              <Field label="Nama ruang atau kelompok" name="name" />
              <select name="level">
                <option value="u">Perguruan Tinggi</option>
                <option value="s">Sekolah</option>
              </select>
              <small>
                Anda menjadi pengajar untuk seluruh kelas di ruang ini. Kode
                peserta tersedia di Pengaturan.
              </small>
            </>
          ) : (
            <>
              <Field name="code" label="Kode dari pengajar" />
              <Field name="name" label="Nama lengkap" />
              <Field name="number" label="NIS / NIM" />
            </>
          )}
          <button className="primary" disabled={busy}>
            {mode === "create" ? "Buat ruang baru" : "Gabung"}
          </button>
        </form>
      )}
    </>
  );
}
function TeacherHome() {
  const { r, name, open, go, course, review } = ctx();
  const data = r.classes.map((c) => ({
    c,
    items: r.tasks.filter((t) => t.c === c.id),
  }));
  const pending = r.submissions.filter((x) => x.score == null);
  const byTask = r.tasks
    .map((t) => ({ t, waiting: pending.filter((x) => x.t === t.id) }))
    .filter((x) => x.waiting.length)
    .sort((a, b) => a.t.due - b.t.due);
  const title = r.school ? "Mata pelajaran" : "Mata kuliah";
  return (
    <div className="stack instruct">
      <div className="flex spread wrap">
        <div>
          <h2 className="bigtitle">Selamat datang, {name.split(" ")[0]}</h2>
          <small>
            {r.name} •{" "}
            {fmt(r.now, {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </small>
        </div>
        <div className="flex wrap">
          <button className="secondary" onClick={() => open("Tambah kelas")}>
            <Plus />
            Tambah kelas
          </button>
          {data.length > 0 && (
            <button className="primary" onClick={() => open("Buat tugas")}>
              <Plus />
              Buat tugas
            </button>
          )}
        </div>
      </div>
      <div className="stats">
        {[
          [BookOpen, title, data.length, 4],
          [ClipboardList, "Tugas terbit", r.tasks.length, 0],
          [PenLine, "Perlu dinilai", pending.length, 1],
          [
            CheckCheck,
            "Sudah dinilai",
            r.submissions.length - pending.length,
            2,
          ],
        ].map(([I, label, n, k]) => (
          <section className="card flex" key={k}>
            <div className={"tile tone" + k}>
              <I />
            </div>
            <div>
              <small>{label}</small>
              <strong>{n}</strong>
            </div>
          </section>
        ))}
      </div>
      <div className="teachgrid">
        <section className="card">
          <Head title={title + " yang diampu"}>
            <button className="link" onClick={() => go(1)}>
              Kelola kelas
            </button>
          </Head>
          {data.map(({ c, items }) => {
            const sent = r.submissions.filter((s) =>
              items.some((t) => t.id === s.t),
            );
            const n = sent.filter((s) => s.score == null).length;
            return (
              <button
                className="row teaching"
                key={c.id}
                onClick={() => go(2, c.id)}
              >
                <Icon c={c} />
                <div className="grow">
                  <strong>{c.name}</strong>
                  <small>
                    {items.length} tugas • {sent.length} jawaban
                  </small>
                </div>
                <span
                  className={
                    "pill " + (n ? "orange" : sent.length ? "green" : "blue")
                  }
                >
                  {n
                    ? n + " perlu dinilai"
                    : sent.length
                      ? "Sudah dinilai"
                      : "Belum ada jawaban"}
                </span>
                <ChevronRight className="go" />
              </button>
            );
          })}
          {!data.length && (
            <Empty>Tambahkan kelas untuk mulai membuat tugas.</Empty>
          )}
        </section>
        <section className="card queue">
          <Head title="Antrean koreksi" />
          <small>Diurutkan berdasarkan tenggat tugas.</small>
          {byTask.map(({ t, waiting }) => (
            <button
              key={t.id}
              className="row"
              onClick={() => review(t, waiting[0].u)}
            >
              <div className="grow">
                <small>{course(t.c).name}</small>
                <strong>{t.title}</strong>
                <small>{stamp(t.due)}</small>
              </div>
              <span className="pill orange">{waiting.length} jawaban</span>
            </button>
          ))}
          {!byTask.length && <Empty>Semua jawaban masuk sudah dinilai.</Empty>}
        </section>
      </div>
    </div>
  );
}
const members = (r) =>
  Object.entries(r.people)
    .filter(([, p]) => p.ok)
    .map(([u, p]) => ({ ...p, u }))
    .sort((a, b) => a.name.localeCompare(b.name, "id-ID"));
const cleanPath = (s) =>
  String(s)
    .replace(/[^\p{L}\p{N} _.-]+/gu, "_")
    .replace(/^\.+/, "")
    .slice(0, 90) || "berkas";
const fullDate = (d) =>
  fmt(d, { day: "numeric", month: "short", year: "numeric" }) +
  " • " +
  tm(d) +
  " WIB";
function saveBlob(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function csvFile(rows) {
  const lines = rows
    .map((row) =>
      row
        .map(
          (x) =>
            '"' +
            String(x ?? "")
              .replace(/^[\s=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(";"),
    )
    .join("\r\n");
  return new Blob(["\ufeff" + lines], { type: "text/csv;charset=utf-8" });
}
function SubmissionsZip({ c, items }) {
  const { r, call, notify } = ctx();
  const [progress, setProgress] = use("");
  const subs = items.flatMap((t, i) =>
    r.submissions.filter((s) => s.t === t.id).map((s) => ({ t, s, i })),
  );
  async function bulk() {
    setProgress("Menyiapkan…");
    try {
      const { zipSync, strToU8 } = await import("fflate");
      const files = {};
      let size = 0;
      for (const [num, { t, s, i }] of subs.entries()) {
        setProgress(num + 1 + " / " + subs.length);
        const p = r.people[s.u],
          dir =
            i +
            1 +
            " - " +
            cleanPath(t.title) +
            "/" +
            cleanPath(p.number) +
            " - " +
            cleanPath(p.name) +
            " - " +
            s.u.slice(-6) +
            "/";
        files[dir + "Jawaban.txt"] = strToU8(
          [
            c.name,
            t.title,
            p.name + " • " + p.number,
            fullDate(s.at),
            "",
            s.body || "Lihat lampiran.",
          ].join("\r\n"),
        );
        if (s.file) {
          const file = await call("download", { id: s.file.id });
          size += file.size;
          if (size > 100 * 1024 * 1024)
            throw Error(
              "Total lampiran melebihi 100 MB. Unduh per tugas atau peserta.",
            );
          files[dir + "Lampiran - " + cleanPath(s.file.name)] = new Uint8Array(
            await file.arrayBuffer(),
          );
        }
      }
      saveBlob(
        new Blob([zipSync(files, { level: 0 })], { type: "application/zip" }),
        cleanPath(c.name) +
          " - " +
          (items.length === 1 ? cleanPath(items[0].title) : "Semua tugas") +
          ".zip",
      );
    } catch (e) {
      notify(e.message);
    } finally {
      setProgress("");
    }
  }
  return (
    <button
      className="secondary"
      onClick={bulk}
      disabled={!!progress || !subs.length}
    >
      <Download />
      {progress || "Unduh jawaban ZIP"}
    </button>
  );
}
function CourseNav({ c, grades }) {
  const { r, go } = ctx();
  return (
    <div className="flex wrap spread coursenav">
      <div className="flex grow">
        <Icon c={c} />
        <label className="grow">
          {r.school ? "Mata pelajaran" : "Mata kuliah"}
          <select
            value={c.id}
            onChange={(e) => go(grades ? 5 : 2, e.target.value)}
          >
            {r.classes.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex wrap">
        <button className="secondary" onClick={() => go(1, c.id)}>
          <BookOpen />
          Materi kelas
        </button>
        <button className="secondary" onClick={() => go(grades ? 2 : 5, c.id)}>
          {grades ? <ClipboardList /> : <ChartColumnBig />}
          {grades ? "Koreksi tugas" : "Rekap nilai"}
        </button>
      </div>
    </div>
  );
}
function CourseWork({ grades = false }) {
  const { r, course, focus, open, review } = ctx();
  const c = course(focus) || r.classes[0];
  if (!c)
    return (
      <section className="card">
        <Head title="Belum ada kelas">
          <button className="primary" onClick={() => open("Tambah kelas")}>
            Tambah kelas
          </button>
        </Head>
      </section>
    );
  const items = r.tasks.filter((x) => x.c === c.id);
  const people = members(r);
  return (
    <div className="stack instruct">
      <CourseNav c={c} grades={grades} />
      {grades ? (
        <GradeMatrix key={c.id} c={c} items={items} people={people} />
      ) : (
        <>
          <section className="card">
            <Head title={c.name}>
              <div className="flex wrap">
                <SubmissionsZip key={c.id} c={c} items={items} />
                <button
                  className="primary"
                  onClick={() => open("Buat tugas", c)}
                >
                  <Plus />
                  Buat tugas
                </button>
              </div>
            </Head>
            <small>
              {items.length} tugas • {people.length}{" "}
              {roles(r, false).toLowerCase()} terdaftar
            </small>
            {items.map((t) => {
              const subs = r.submissions.filter((s) => s.t === t.id);
              const n = subs.filter((x) => x.score == null).length;
              return (
                <div className="assignment" key={t.id}>
                  <button onClick={() => review(t)} className="flex">
                    <span className={"tile tone" + c.color}>
                      <FileText />
                    </span>
                    <div>
                      <strong>{t.title}</strong>
                      <small>{fullDate(t.due)}</small>
                    </div>
                  </button>
                  <div>
                    <strong>
                      {subs.length}/{people.length} masuk
                    </strong>
                    <progress value={subs.length} max={people.length || 1} />
                  </div>
                  <div>
                    <strong>{n} perlu dinilai</strong>
                    <small>
                      {subs.length - n} dinilai • {people.length - subs.length}{" "}
                      belum kirim
                    </small>
                  </div>
                  <button
                    className={n ? "primary" : "secondary"}
                    onClick={() => review(t)}
                  >
                    {n ? "Koreksi" : "Lihat tugas"}
                  </button>
                </div>
              );
            })}
            {!items.length && <Empty>Belum ada tugas untuk {c.name}.</Empty>}
          </section>
        </>
      )}
    </div>
  );
}
function GradeMatrix({ c, items, people }) {
  const { r, review } = ctx();
  const [q, Q] = use("");
  const cols = [...items, ...r.exams.filter((e) => e.c === c.id)];
  const rows = people
    .filter((p) =>
      (p.name + " " + p.number).toLowerCase().includes(q.toLowerCase()),
    )
    .map((p) => {
      const cells = cols.map((t) =>
        t.due
          ? r.submissions.find((s) => s.t === t.id && s.u === p.u)
          : r.attempts.find((a) => a.e === t.id && a.u === p.u && a.done),
      );
      const scores = cells.filter((s) => s?.score != null).map((s) => s.score);
      return {
        p,
        cells,
        average: scores.length
          ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)
          : "–",
      };
    });
  const value = (s) => (!s ? "–" : (s.score ?? "Perlu dinilai"));
  function report() {
    saveBlob(
      csvFile([
        [
          "Nama",
          r.school ? "NIS" : "NIM",
          ...cols.map(
            (x, i) =>
              i + 1 + ". " + x.title + " (" + fullDate(x.due || x.start) + ")",
          ),
          "Rata-rata",
        ],
        ...rows.map(({ p, cells, average }) => [
          p.name,
          p.number,
          ...cells.map(value),
          average,
        ]),
      ]),
      cleanPath(c.name) + " - Rekap nilai.csv",
    );
  }
  return (
    <section className="card">
      <Head title={"Rekap nilai • " + c.name}>
        <button className="secondary" onClick={report}>
          <Download />
          Unduh CSV
        </button>
      </Head>
      <p>
        Pilih nilai tugas untuk melihat atau mengubah koreksi. Rata-rata hanya
        mencakup hasil yang sudah dinilai.
      </p>
      <input
        className="personsearch"
        placeholder="Cari nama atau nomor induk"
        aria-label="Cari peserta"
        value={q}
        onChange={(e) => Q(e.target.value)}
      />
      <div className="matrix">
        <table>
          <thead>
            <tr>
              <th>Peserta</th>
              {cols.map((t) => (
                <th key={t.id}>
                  {t.due ? (
                    <button className="link" onClick={() => review(t)}>
                      {t.title}
                    </button>
                  ) : (
                    t.title
                  )}
                  <small>
                    {t.due ? "Tugas" : "Ujian"} • {fmt(t.due || t.start)}
                  </small>
                </th>
              ))}
              <th>Rata-rata</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, cells, average }) => (
              <tr key={p.u}>
                <th>
                  {p.name}
                  <small>{p.number}</small>
                </th>
                {cells.map((s, i) => (
                  <td key={cols[i].id}>
                    {s && cols[i].due ? (
                      <button
                        className={
                          "pill " + (s.score == null ? "orange" : "green")
                        }
                        onClick={() => review(cols[i], p.u)}
                      >
                        {value(s)}
                      </button>
                    ) : (
                      value(s)
                    )}
                  </td>
                ))}
                <td>
                  <b>{average}</b>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <Empty>Belum ada peserta yang sesuai.</Empty>}
      <small>“–” berarti belum ada jawaban atau hasil ujian.</small>
    </section>
  );
}

function Marking({ t, startUser }) {
  const { r, course, review, go, busy, act, notify, err } = ctx();
  const c = course(t.c),
    siblings = r.tasks.filter((x) => x.c === c.id);
  const list = r.submissions.filter((s) => s.t === t.id);
  const people = members(r).map((p) => ({
    ...p,
    s: list.find((x) => x.u === p.u),
  }));
  const ungraded = people.filter((x) => x.s && x.s.score == null);
  const [user, U] = use(
    startUser || ungraded[0]?.u || list[0]?.u || people[0]?.u,
  );
  const [filter, L] = use("all"),
    [query, Q] = use(""),
    [drafts, D] = use({});
  const current = people.find((p) => p.u === user),
    s = current?.s;
  const tabs = [
    ["all", "Semua", people.length],
    ["pending", "Perlu dinilai", ungraded.length],
    ["graded", "Dinilai", list.length - ungraded.length],
    ["missing", "Belum kirim", people.length - list.length],
    ["late", "Terlambat", list.filter((x) => x.at > t.due).length],
  ];
  function results(q, k) {
    return people.filter(
      (p) =>
        (p.name + " " + p.number)
          .toLowerCase()
          .includes(q.trim().toLowerCase()) &&
        (k === "all" ||
          (k === "pending" && p.s && p.s.score == null) ||
          (k === "graded" && p.s?.score != null) ||
          (k === "missing" && !p.s) ||
          (k === "late" && p.s?.at > t.due)),
    );
  }
  const shown = results(query, filter);
  function change(q, k) {
    Q(q);
    L(k);
    U(results(q, k)[0]?.u);
  }
  const draft = drafts[user] || {
    points: t.rubric.map((_, i) => s?.points?.[i] ?? s?.score ?? ""),
    feedback: s?.feedback || "",
    at: s?.at,
    version: s?.version ?? 0,
  };
  function edit(fields) {
    D({ ...drafts, [user]: { ...draft, ...fields } });
  }
  const final = draft.points.every((v) => v !== "" && +v >= 0 && +v <= 100)
    ? Math.round(
        draft.points.reduce((n, x) => n + Number(x), 0) / draft.points.length,
      )
    : "–";
  const other = people
    .filter((p) => p.s?.body && p.u !== user)
    .map((p) => ({ p, score: similarity(s?.body || "", p.s.body) }))
    .sort((a, b) => b.score - a.score)[0];
  const options = shown.filter((p) => p.u !== user && p.s && p.s.score == null);
  const next =
    options.find((p) => shown.indexOf(p) > shown.indexOf(current)) ||
    options[0];
  async function save(ev) {
    ev.preventDefault();
    const again = ev.nativeEvent.submitter?.value === "next";
    if (
      await act(
        "grade",
        {
          id: t.id,
          u: user,
          at: draft.at,
          version: draft.version,
          points: draft.points,
          feedback: draft.feedback.trim(),
        },
        null,
        false,
      )
    ) {
      D((old) => {
        let copy = { ...old };
        delete copy[user];
        return copy;
      });
      if (again && next) U(next.u);
      else if (filter === "pending") {
        L("all");
      }
      document.getElementById("paper")?.scrollIntoView({ block: "nearest" });
    }
  }
  function exportTask() {
    saveBlob(
      csvFile([
        [
          "Nama",
          r.school ? "NIS" : "NIM",
          "Kelas",
          "Tugas",
          "Tenggat",
          "Dikirim",
          "Status",
          ...t.rubric,
          "Nilai",
          "Umpan balik",
        ],
        ...people.map(({ name, number, s }) => [
          name,
          number,
          c.name,
          t.title,
          fullDate(t.due),
          s ? fullDate(s.at) : "",
          !s ? "Belum kirim" : s.at > t.due ? "Terlambat" : "Tepat waktu",
          ...t.rubric.map((_, i) => s?.points?.[i]),
          s?.score,
          s?.feedback,
        ]),
      ]),
      cleanPath(c.name) + " - " + cleanPath(t.title) + ".csv",
    );
  }
  return (
    <div className="stack instruct">
      <section className="card headingtask">
        <div className="flex spread wrap">
          <button className="link" onClick={() => go(2, c.id)}>
            {c.name} • Semua tugas
          </button>
          <div className="flex wrap">
            <SubmissionsZip c={c} items={[t]} />
            <button className="secondary" onClick={exportTask}>
              <Download />
              Rekap CSV
            </button>
          </div>
        </div>
        <div className="flex wrap">
          <Icon c={c} />
          <div className="grow">
            <h2>{t.title}</h2>
            <small>
              Tenggat {fullDate(t.due)} • {list.length} dari {people.length}{" "}
              mengumpulkan
            </small>
          </div>
          <select
            aria-label="Pilih tugas"
            value={t.id}
            onChange={(ev) =>
              review(siblings.find((x) => x.id === ev.target.value))
            }
          >
            {siblings.map((x, i) => (
              <option value={x.id} key={x.id}>
                {i + 1}. {x.title} • {fmt(x.due)}
              </option>
            ))}
          </select>
        </div>
        <details>
          <summary>Instruksi dan lampiran tugas</summary>
          <p className="pre">{t.body}</p>
          <File f={t.file} />
        </details>
      </section>
      <div className="flex wrap filters">
        {tabs.map(([key, label, n]) => (
          <button
            key={key}
            disabled={busy}
            aria-pressed={filter === key}
            onClick={() => change(query, key)}
          >
            {label} <b>{n}</b>
          </button>
        ))}
      </div>
      <div className="correctgrid">
        <section className="card roster">
          <Head title={"Daftar " + roles(r, false).toLowerCase()} />
          <input
            type="search"
            aria-label="Cari peserta"
            placeholder={r.school ? "Cari nama atau NIS" : "Cari nama atau NIM"}
            value={query}
            disabled={busy}
            onChange={(ev) => change(ev.target.value, filter)}
          />
          <div className="names">
            {shown.map((p) => (
              <button
                disabled={busy}
                aria-pressed={p.u === user}
                onClick={() => U(p.u)}
                key={p.u}
              >
                <div className="grow">
                  <strong>{p.name}</strong>
                  <small>
                    {p.number}
                    {drafts[p.u] ? " • Draf" : ""}
                  </small>
                </div>
                <span
                  className={
                    "pill " +
                    (!p.s ? "" : p.s.score != null ? "green" : "orange")
                  }
                >
                  {!p.s ? "Belum kirim" : (p.s.score ?? "Koreksi")}
                </span>
              </button>
            ))}
            {!shown.length && <Empty>Tidak ada peserta yang sesuai.</Empty>}
          </div>
        </section>
        <section className="card paper" id="paper">
          {!current ? (
            <Empty>Pilih peserta untuk memeriksa jawabannya.</Empty>
          ) : (
            <>
              <Head title={current.name}>
                {s && (
                  <span className={"pill " + (s.at > t.due ? "red" : "green")}>
                    {s.at > t.due ? "Terlambat" : "Tepat waktu"}
                  </span>
                )}
              </Head>
              <small>
                {current.number}
                {s ? " • Dikirim " + fullDate(s.at) : ""}
              </small>
              {!s ? (
                <Empty>Peserta ini belum mengumpulkan tugas.</Empty>
              ) : (
                <>
                  <div className="answer">
                    <strong>Jawaban</strong>
                    {s.body && <p className="pre">{s.body}</p>}
                    <File f={s.file} />
                  </div>
                  {other && s.body?.trim().split(/\s+/).length >= 3 && (
                    <details className="compare">
                      <summary>
                        Kemiripan teks tertinggi {other.score}% • {other.p.name}
                      </summary>
                      <p>
                        Perbandingan tiga kata berurutan pada tugas ini, tanpa
                        lampiran. Tinjau manual.
                      </p>
                      <p className="pre">{other.p.s.body}</p>
                    </details>
                  )}
                  <form onSubmit={save} key={user}>
                    <Head title="Rubrik penilaian">
                      <span className="pill blue">
                        Nilai akhir {final} / 100
                      </span>
                    </Head>
                    <div className="rubric">
                      {t.rubric.map((label, i) => (
                        <label key={i}>
                          {label}
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="1"
                            required
                            disabled={busy}
                            value={draft.points[i]}
                            placeholder="0–100"
                            onChange={(e) =>
                              edit({
                                points: draft.points.map((v, j) =>
                                  i === j ? e.target.value : v,
                                ),
                              })
                            }
                          />
                        </label>
                      ))}
                    </div>
                    <label>
                      Umpan balik
                      <textarea
                        maxLength="1500"
                        disabled={busy}
                        value={draft.feedback}
                        onChange={(e) => edit({ feedback: e.target.value })}
                        placeholder="Apa yang sudah baik dan perlu diperbaiki?"
                      />
                    </label>
                    {err && <small role="alert">{err}</small>}
                    {drafts[user] &&
                    (draft.at !== s.at ||
                      draft.version !== (s.version ?? 0)) ? (
                      <button
                        type="button"
                        className="secondary"
                        onClick={() =>
                          D((old) => {
                            let copy = { ...old };
                            delete copy[user];
                            return copy;
                          })
                        }
                      >
                        Jawaban atau nilai berubah. Muat ulang penilaian
                      </button>
                    ) : (
                      <div className="flex wrap">
                        <button
                          className={next ? "secondary" : "primary"}
                          type="submit"
                          disabled={busy}
                          value="save"
                        >
                          {s.score != null ? "Perbarui nilai" : "Simpan nilai"}
                        </button>
                        {next && (
                          <button
                            className="primary"
                            type="submit"
                            disabled={busy}
                            value="next"
                          >
                            Simpan & lanjut
                          </button>
                        )}
                      </div>
                    )}
                    {next && <small>Berikutnya • {next.name}</small>}
                  </form>
                </>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function SearchBox() {
  const { r, go, open, teacher } = ctx(),
    [q, Q] = use("");
  const rows = [
    ...r.tasks.map((x) => [
      x.title,
      "Tugas • " +
        r.classes.find((c) => c.id === x.c).name +
        " • " +
        stamp(x.due),
      () => open(teacher ? "Penilaian" : "Detail tugas", x),
    ]),
    ...r.classes.map((x) => [x.name, "Kelas", () => go(1, x.id)]),
    ...r.materials.map((x) => [x.title, "Materi", () => go(1, x.c)]),
    ...r.exams.map((x) => [x.title, "Ujian", () => go(3)]),
  ].filter((x) => (x[0] + " " + x[1]).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <input
        autoFocus
        placeholder="Cari tugas, materi, kelas, atau ujian…"
        value={q}
        onChange={(e) => Q(e.target.value)}
      />
      {rows.map(([a, b, fn], i) => (
        <button key={i} className="row" onClick={fn}>
          <Search />
          <div>
            <strong>{a}</strong>
            <small>{b}</small>
          </div>
        </button>
      ))}
      {!rows.length && <Empty>Tidak ditemukan.</Empty>}
    </>
  );
}
