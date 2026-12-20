import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { portal } from "./lib/portal.js";
const db = new DatabaseSync(":memory:");
db.exec(readFileSync("drizzle/0000_glamorous_sasquatch.sql", "utf8"));
const env = {
  DB: {
    prepare(sql) {
      return {
        bind(...params) {
          return {
            first: () => db.prepare(sql).get(...params),
            run: () => ({ meta: db.prepare(sql).run(...params) }),
          };
        },
      };
    },
  },
};
const now = Date.now(),
  device = crypto.randomUUID();
let code = "";
async function api(who, op, fields = {}, denied = false) {
  const req = new Request("https://localhost/api", {
    method: "POST",
    headers: { "x-ruang": "1" },
    body: JSON.stringify({ op, code, device, ...fields }),
  });
  const res = await (await portal(req, env, who)).json();
  assert.equal(
    !!res.error,
    denied,
    op + ": " + (res.error || "seharusnya ditolak"),
  );
  return res;
}
const teacher = "A",
  student = "B";
await api(null, "read", {}, true);
const demo = await api(teacher, "read");
assert.equal(demo.state.tasks.length, 7);
assert.equal(demo.state.exams[0].qs, undefined);
code = (await api(teacher, "create", { name: "Informatika" })).state.code;
const c = (await api(teacher, "class", { title: "Web", name: "Guru" })).state
  .classes[0].id;
await api(student, "join", { name: "Siswa", number: "007" });
const u = Object.keys((await api(teacher, "read")).state.people)[0];
await api(student, "read", { teacher: true }, true);
await api(teacher, "approve", { u });
await api(student, "class", { teacher: true, title: "X", name: "X" }, true);
await api(
  teacher,
  "task",
  { c, title: "X", body: "x", rubric: "A,B", due: now - 100 },
  true,
);
const id = (
  await api(teacher, "task", {
    c,
    title: "Tugas",
    body: "uji",
    rubric: "A,B",
    due: now + 60000,
  })
).state.tasks[0].id;
const at = (await api(student, "submit", { id, body: "Satu dua tiga" })).state
  .submissions[0].at;
await api(teacher, "grade", { u, id, at, points: [70, 90] });
assert.equal((await api(student, "read")).state.submissions[0].score, 80);
await api(student, "submit", { id, body: "baru" }, true);
const exam = {
  c,
  title: "Ujian",
  start: now - 60000,
  end: now + 600000,
  minutes: 5,
  limit: 2,
  token: "uji",
  qs: [{ q: "Satu tambah satu?", opts: ["1", "2", "3", "4"], correct: 1 }],
};
const eid = (await api(teacher, "exam", exam)).state.exams[0].id;
const start = { number: "007", token: "uji", id: eid };
assert.equal((await api(student, "read")).state.exams[0].token, undefined);
await api(student, "start", { ...start, token: "salah" }, true);
const x = await api(student, "start", start);
assert.equal(x.questions[0].correct, undefined);
await api(student, "resume", { id: eid, device: crypto.randomUUID() }, true);
await api(student, "event", { id: eid, body: "pindah tab" });
assert.equal(
  (await api(student, "event", { id: eid, body: "salin" })).state.attempts[0]
    .locked,
  true,
);
assert.equal(
  (await api(student, "finish", { id: eid, answers: {} })).state.attempts[0]
    .done,
  undefined,
);
await api(teacher, "unlock", { id: eid, u });
const saved = await api(student, "finish", {
  id: eid,
  answers: { 0: x.questions[0].opts.indexOf("2") },
});
assert.equal(saved.state.attempts[0].score, 100);
await api(student, "start", start, true);
const key = "a".repeat(64);
const guarded = (await api(teacher, "exam", { ...exam, seb: true, key })).state
  .exams[0].id;
await api(student, "start", { ...start, id: guarded }, true);
const ck = Buffer.from(
  await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode("https://localhost/" + key),
  ),
).toString("hex");
await api(student, "start", { ...start, id: guarded, ck });
await api(student, "save", { id: guarded, answers: {} }, true);
await api(student, "finish", { id: guarded, ck, answers: {} });
const cam = (await api(teacher, "exam", { ...exam, cam: true })).state.exams[0]
  .id;
await api(student, "start", { ...start, id: cam }, true);
console.log(
  "PASS • access, roles, join, deadlines, grading, tokens, answer isolation, session, lock, SEB validation and camera consent",
);

// Map by task and participant even when different courses reuse the same title.
const c2 = (
  await api(teacher, "class", { title: "Statistika", name: "Guru" })
).state.classes.at(-1).id;
const otherTask = (
  await api(teacher, "task", {
    c: c2,
    title: "Tugas",
    body: "Kelas kedua",
    rubric: "Isi",
    due: Date.now() + 600000,
  })
).state.tasks[0];
assert.notEqual(otherTask.id, id);
const task2 = otherTask.id;
const firstAnswer = (
  await api(student, "submit", { id: task2, body: "Tugas kelas kedua" })
).state.submissions.find((s) => s.t === task2);
const another = "C";
await api(another, "join", { name: "Peserta Dua", number: "008" });
const u2 = Object.keys((await api(teacher, "read")).state.people).find(
  (k) => k !== u,
);
await api(teacher, "approve", { u: u2 });
const secondAnswer = (
  await api(another, "submit", { id: task2, body: "Hasil peserta dua" })
).state.submissions[0];
await api(
  student,
  "grade",
  { u, id: task2, points: [100], at: firstAnswer.at },
  true,
);
await api(teacher, "grade", { u, id: task2, points: [0], at: firstAnswer.at });
await api(
  teacher,
  "grade",
  { u, id: task2, points: [97], at: firstAnswer.at, version: 0 },
  true,
);
const graded = (
  await api(teacher, "grade", {
    u: u2,
    id: task2,
    points: [92],
    at: secondAnswer.at,
  })
).state;
assert.equal(graded.submissions.find((x) => x.t === id && x.u === u).score, 80);
assert.equal(
  graded.submissions.find((x) => x.t === task2 && x.u === u).score,
  0,
);
assert.equal(
  graded.submissions.find((x) => x.t === task2 && x.u === u2).score,
  92,
);
assert.equal((await api(another, "read")).state.submissions.length, 1);
console.log(
  "PASS • identical titles, different courses, independent grades, grade changes and participant privacy",
);
