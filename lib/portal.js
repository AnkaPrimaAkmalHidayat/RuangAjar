const uid = () => crypto.randomUUID().replaceAll("-", "").slice(0, 16);
const sha = async (s) =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
    ),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
function check(ok, msg = "Akses ditolak.") {
  if (!ok) throw new Error(msg);
}
function str(v, n = 160) {
  check(
    typeof v === "string" && v.trim() && v.length <= n,
    "Isi kolom dengan benar (maks. " + n + " karakter).",
  );
  return v.trim();
}
function num(x, max = 100, min = 0) {
  check(
    Number.isInteger(+x) && +x >= min && +x <= max,
    "Angka di luar rentang.",
  );
  return +x;
}
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    let j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
const rubric = ["Ketepatan", "Kelengkapan", "Penyajian"];
function room(owner, name, school, demo) {
  const r = {
    owner,
    name,
    school,
    people: {},
    classes: [],
    tasks: [],
    exams: [],
    submissions: [],
    attempts: [],
    posts: [],
    materials: [],
    sessions: [],
  };
  if (!demo) return r;
  const now = Date.now(),
    day = (d, h = 23, m = 59) =>
      Math.floor((now + 25200000) / 86400000 + d) * 86400000 +
      (h - 7) * 3600000 +
      m * 60000;
  const offset = now >= day(0, 23, 55) ? 1 : 0;
  r.people.sample = {
    name: school ? "Raka Putra" : "Raka Pratama",
    number: school ? "2026008" : "230401028",
    ok: true,
  };
  r.people.other = { name: "Nadia Putri", number: "230401011", ok: true };
  const names = school
    ? ["Informatika", "Matematika", "Seni Budaya", "Bahasa Indonesia", "IPA"]
    : [
        "Pemrograman Web",
        "Statistika",
        "Desain Antarmuka",
        "Bahasa Indonesia",
        "Basis Data",
      ];
  const teachers = [
    "Arif Hidayat",
    "Nina Lestari",
    "Dimas Putra",
    "Rani Ananda",
    "Fajar Wijaya",
  ];
  const titles = school
    ? [
        "Membuat Website Sederhana",
        "Latihan Statistika",
        "Desain Poster Lingkungan",
        "Esai Argumentatif",
        "Laporan Praktikum IPA",
        "Struktur Dasar HTML",
        "Penyajian Data",
      ]
    : [
        "Implementasi REST API",
        "Analisis Data Deskriptif",
        "Prototipe Aplikasi Mobile",
        "Esai Argumentatif",
        "Perancangan Basis Data",
        "Struktur Dasar HTML",
        "Penyajian Data",
      ];
  const instructions = [
    school
      ? "Buat halaman profil sekolah dengan HTML dan CSS."
      : "Buat REST API untuk mengelola daftar buku. Sertakan contoh permintaan GET, POST, PUT, dan DELETE serta dokumentasi pengujian.",
    "Hitung rata-rata, median, dan modus data 6, 8, 7, 9, 7, 5. Jelaskan arti setiap hasil dan buat grafik.",
    school
      ? "Buat poster tentang cara menjaga kebersihan lingkungan sekolah."
      : "Buat prototipe tiga layar aplikasi belajar dan jelaskan alur penggunanya.",
    "Tulis esai 500 kata tentang dampak teknologi pada pendidikan. Sertakan dua sumber.",
    school
      ? "Tuliskan tujuan, metode, hasil, dan kesimpulan percobaan pertumbuhan tanaman."
      : "Buat diagram relasi entitas untuk perpustakaan. Tentukan kunci primer dan relasi antar tabel.",
    "Jelaskan struktur dasar halaman HTML.",
    "Buat diagram batang dan jelaskan simpulannya.",
  ];
  names.forEach((name, i) => {
    r.classes.push({ id: "c" + i, name, teacher: teachers[i], color: i });
    r.materials.push({
      id: "m" + i,
      c: "c" + i,
      title: [
        "Pengantar Web",
        "Ukuran Pemusatan Data",
        "Prinsip Desain",
        "Struktur Esai",
        school ? "Metode Ilmiah" : "Relasi Tabel",
      ][i],
      body: [
        "HTML menyusun struktur halaman, CSS mengatur tampilan, dan JavaScript mengatur interaksi. REST API menggunakan metode HTTP untuk mengakses dan memperbarui sumber daya.",
        "Rata-rata adalah jumlah data dibagi banyak data. Median adalah nilai tengah data yang telah diurutkan. Modus adalah nilai yang paling sering muncul.",
        "Kontras membentuk hierarki visual. Gunakan perataan, pengulangan, dan jarak untuk mengelompokkan informasi terkait.",
        "Mulai dengan tesis yang jelas, susun argumen berdasarkan bukti, lalu simpulkan tanpa menambah argumen baru.",
        school
          ? "Tentukan hipotesis, variabel bebas, variabel terikat, serta variabel kontrol sebelum melakukan eksperimen."
          : "Kunci primer membedakan setiap baris. Kunci asing mengacu ke kunci pada tabel lain untuk menghubungkan dua entitas.",
      ][i],
    });
  });
  titles.forEach((title, i) =>
    r.tasks.push({
      id: "t" + i,
      c: "c" + (i % 5),
      title,
      body: instructions[i],
      due: day(
        [0, 1, 2, 4, 6, -1, -3][i] + offset,
        [23, 16, 23, 20, 23, 23, 23][i],
        [59, 0, 59, 0, 59, 59, 59][i],
      ),
      rubric,
      late: false,
    }),
  );
  r.submissions = [
    {
      u: "sample",
      t: "t5",
      body: "Halaman memiliki elemen html, head untuk metadata, serta body untuk konten utama.",
      at: day(-2),
      score: 90,
      feedback: "Struktur sudah tepat. Tambahkan contoh kode.",
    },
    {
      u: "sample",
      t: "t6",
      at: day(-4),
      body: "Diagram menunjukkan peningkatan jumlah peserta.",
      score: 86,
    },
    {
      u: "other",
      t: "t1",
      at: now - 50000,
      body: "Median data diperoleh setelah mengurutkan semua nilai. Nilai tengah dan modus sama dengan tujuh.",
    },
  ];
  r.sessions = [0, 1, 2, 3, 4].map((i) => ({
    id: "s" + i,
    c: "c" + i,
    start: day([0, 0, 0, 1, 2][i], [8, 10, 13, 9, 11][i], 0),
    minutes: 90,
    title: "Pertemuan " + (i + 5),
    present: [],
  }));
  r.exams = [
    {
      id: "e1",
      c: "c1",
      title: "Kuis Statistika Dasar",
      start: day(0, 0, 0),
      end: day(7),
      minutes: 20,
      limit: 3,
      token: "",
      key: "",
      cam: false,
      qs: [
        ["Berapakah rata-rata 4, 6, dan 8?", "6", "4", "8", "9"],
        ["Median dari 2, 5, 7, 8, 9 adalah …", "7", "5", "8", "6"],
        [
          "Nilai yang paling sering muncul disebut …",
          "Modus",
          "Median",
          "Rentang",
          "Rata-rata",
        ],
      ].map(([q, ...opts]) => ({ q, opts, correct: 0 })),
    },
  ];
  return r;
}
function finish(r, a) {
  const e = r.exams.find((x) => x.id === a.e);
  a.score = Math.round(
    (100 * e.qs.filter((q, i) => a.answers[i] === q.correct).length) /
      e.qs.length,
  );
  a.done = Math.min(a.until, Date.now());
}
function view(r, me, teacher, code) {
  const { owner, ...v } = structuredClone(r);
  v.me = me;
  v.teacher = teacher;
  v.code = code;
  v.now = Date.now();
  for (const a of v.attempts) {
    delete a.device;
    delete a.order;
    delete a.answers;
  }
  if (!teacher) {
    v.people = { [me]: v.people[me] };
    v.attempts = v.attempts.filter((a) => a.u === me);
    v.submissions = v.submissions.filter((a) => a.u === me);
    if (v.attempts.some((a) => !a.done)) {
      v.posts = [];
      v.materials = [];
      v.submissions = [];
      v.tasks = [];
      v.sessions = [];
    }
    for (const s of v.sessions) s.present = s.present.filter((x) => x === me);
  }
  for (const e of v.exams) {
    e.count = e.qs.length;
    e.seb = !!e.key;
    e.hasToken = !!e.token;
    delete e.key;
    if (!teacher) {
      delete e.qs;
      delete e.token;
    }
  }
  return v;
}
function questions(e, a) {
  return a.order.map(({ i, opts }) => ({
    q: e.qs[i].q,
    opts: opts.map((j) => e.qs[i].opts[j]),
    chosen: opts.indexOf(a.answers[i]),
  }));
}
const json = (data) =>
  Response.json(data, { headers: { "Cache-Control": "private, no-store" } });
export async function portal(req, env, identity) {
  try {
    check(identity, "Silakan masuk menggunakan akun Anda.");
    check(
      req.method === "POST" &&
        req.headers.get("x-ruang") === "1" &&
        req.headers.get("sec-fetch-site") !== "cross-site",
    );
    const db = env.DB,
      bucket = env.BUCKET;
    const form = req.headers.get("content-type")?.includes("multipart")
      ? await req.formData()
      : null;
    const b = form ? JSON.parse(form.get("payload")) : await req.json();
    const op = b.op,
      demo = !b.code && op !== "create",
      school = !!b.school;
    const code = demo
      ? "demo" + (school ? "s" : "u") + (await sha(identity))
      : op === "create"
        ? uid().toUpperCase()
        : str(b.code, 16).toUpperCase();
    const user = (await sha(code + ":" + identity)).slice(0, 32);
    const now = Date.now();
    if (op === "read")
      await db.prepare("DELETE FROM frames WHERE expires<=?").bind(now).run();
    const get = () =>
      db.prepare("SELECT data,rev FROM rooms WHERE id=?").bind(code).first();
    let row = await get();
    if (!row && (demo || op === "create")) {
      const r = room(
        user,
        demo
          ? school
            ? "SMA Nusantara"
            : "Universitas Nusantara"
          : str(b.name, 70),
        school,
        demo,
      );
      await db
        .prepare("INSERT OR IGNORE INTO rooms VALUES (?,?,0)")
        .bind(code, JSON.stringify(r))
        .run();
      row = await get();
    }
    check(row, "Kode ruang tidak ditemukan.");
    let upload;
    for (let retry = 0; retry < 6; retry++) {
      const r = JSON.parse(row.data),
        teacher = r.owner === user && (!demo || b.teacher),
        me = teacher ? r.owner : demo ? "sample" : user;
      const p = r.people[me];
      const cls = r.classes.find((x) => x.id === b.c),
        t = r.tasks.find((x) => x.id === b.id),
        e = r.exams.find((x) => x.id === b.id);
      const u = teacher ? b.u : me,
        a = r.attempts.find((x) => x.e === b.id && x.u === u);
      const frameId = code + "/" + b.id + "/" + u;
      let changed = false,
        extra = {};
      if (demo && !r.reviewExamples) {
        r.reviewExamples = true;
        const examples = [
          ["ayu", "Ayu Lestari", "034"],
          ["bima", "Bima Saputra", "041"],
          ["citra", "Citra Dewi", "056"],
          ["dewa", "Dewa Prasetya", "069"],
        ];
        for (const [u, name, n] of examples)
          r.people[u] = {
            name,
            number: (r.school ? "2026" : "230401") + n,
            ok: true,
          };
        const add = (u, index, body, score) => {
          const t = r.tasks.find((t) => t.id === "t" + index);
          if (!t || r.submissions.some((x) => x.u === u && x.t === t.id))
            return;
          const at = Math.min(
            now - 1800000 - r.submissions.length * 2000000,
            t.due - 3600000,
          );
          r.submissions.push({ u, t: t.id, body, at, score });
        };
        add(
          "ayu",
          0,
          r.school
            ? "Saya membuat halaman profil sekolah dengan bagian tentang kami, kegiatan, dan kontak. Navigasi berubah menjadi menu vertikal di HP."
            : "Saya menggunakan GET /buku untuk daftar dan POST /buku untuk menambah buku. PUT /buku/12 memperbarui data. DELETE /buku/12 mengembalikan status 204. Saya juga menguji kasus ID yang tidak ada dan menerima respons 404.",
        );
        add(
          "bima",
          0,
          r.school
            ? "Halaman berisi judul, daftar prestasi dan footer. Tata letak galeri memakai CSS Grid dua kolom."
            : "Endpoint GET /buku menerima parameter pencarian judul. Saya menguji data kosong dan memeriksa status 200. POST /buku mengembalikan 201 saat berhasil dan 400 jika judul kosong.",
        );
        add(
          "citra",
          0,
          r.school
            ? "Profil menampilkan sejarah, visi dan foto gedung. Saya menggunakan warna sekolah pada menu dan tombol navigasi."
            : "Hasil pengujian buku dengan ID 7 mencakup penambahan, pembacaan, pembaruan dan penghapusan. Setelah dihapus, GET /buku/7 mengembalikan 404.",
          88,
        );
        add(
          "ayu",
          5,
          "Elemen head berisi judul dan metadata. Isi utama yang terlihat ada di dalam body.",
          92,
        );
        add(
          "citra",
          5,
          "Saya memakai tag html sebagai akar dokumen. Di dalam body saya membagi halaman menjadi header, main dan footer.",
        );
        add(
          "bima",
          1,
          "Jumlah enam data adalah 42. Rata-rata 7, median 7 dan modus 7. Dari diagram frekuensi, angka 7 muncul dua kali.",
          94,
        );
        add(
          "dewa",
          1,
          "Setelah diurutkan datanya 5, 6, 7, 7, 8, 9. Modusnya 7. Kedua angka tengah juga sama dengan 7.",
        );
        add(
          "dewa",
          6,
          "Sumbu mendatar menunjukkan bulan. Tinggi batang menunjukkan jumlah kunjungan dan bulan Maret memiliki kunjungan tertinggi.",
          85,
        );
        add(
          "bima",
          2,
          r.school
            ? "Poster saya menampilkan tiga tempat sampah terpisah dan ajakan memilah sampah sejak dari kelas."
            : "Alur prototipe dimulai dari beranda, dilanjutkan halaman detail tugas dan berakhir pada konfirmasi pengumpulan. Navigasi utama berada di bawah.",
        );
        add(
          "ayu",
          3,
          "Teknologi membantu siswa mengulang materi di luar kelas. Akses internet yang tidak merata masih menjadi tantangan.",
          78,
        );
        changed = true;
      }
      for (const att of r.attempts)
        if (!att.done && now >= att.until) {
          finish(r, att);
          changed = true;
        }
      if (op === "join" && !teacher && !p && !demo) {
        r.people[user] = {
          name: str(b.name, 60),
          number: str(b.number, 32),
          ok: false,
        };
        changed = true;
      } else {
        check(
          teacher || p?.ok,
          "Keanggotaan belum disetujui pengajar. Coba lagi setelah dikonfirmasi.",
        );
        if (!teacher && r.attempts.some((x) => x.u === me && !x.done))
          check(
            ["read", "resume", "save", "event", "finish", "frame"].includes(op),
            "Selesaikan ujian aktif terlebih dahulu.",
          );
        const file = form?.get("file");
        if (file?.size && ["task", "material", "submit"].includes(op)) {
          check(file.size <= 10 * 1024 * 1024, "Batas unggahan 10 MB.");
          check(teacher ? op !== "submit" : op === "submit" && t);
          if (op === "submit")
            check(
              (now <= t.due || t.late) &&
                !r.submissions.some(
                  (s) => s.t === t.id && s.u === me && s.score != null,
                ),
              "Pengumpulan ditutup.",
            );
          if (!upload) {
            upload = { id: uid(), name: str(file.name, 190) };
            await bucket.put(code + "/" + upload.id, file.stream());
          }
        }
        if (op === "download") {
          const item = [
            ...r.tasks,
            ...r.materials,
            ...r.submissions.filter((x) => teacher || x.u === me),
          ].find((x) => x.file?.id === b.id);
          check(item);
          const obj = await bucket.get(code + "/" + item.file.id);
          check(obj, "Berkas tidak ditemukan.");
          return new Response(obj.body, {
            headers: {
              "Content-Type": "application/octet-stream",
              "Content-Disposition": "attachment",
              "Cache-Control": "no-store",
              "X-Content-Type-Options": "nosniff",
            },
          });
        }
        if (op === "read" || op === "create" || op === "join") {
        } else if (op === "approve") {
          check(teacher && r.people[u]);
          r.people[u].ok = true;
          changed = true;
        } else if (op === "class") {
          check(teacher);
          r.classes.push({
            id: uid(),
            name: str(b.title, 70),
            teacher: str(b.name, 60),
            color: r.classes.length % 6,
          });
          changed = true;
        } else if (["task", "material", "session", "exam"].includes(op)) {
          check(teacher && cls, "Pilih kelas terlebih dahulu.");
          const base = {
            id: uid(),
            c: cls.id,
            title: str(b.title, 110),
            file: upload,
          };
          if (op === "task")
            check(
              b.rubric?.split(",").some((v) => v.trim()),
              "Isi kriteria penilaian.",
            );
          if (op === "task")
            r.tasks.unshift({
              ...base,
              body: str(b.body, 4000),
              due: num(b.due, 9e13, now + 1),
              late: !!b.late,
              rubric: str(b.rubric, 300)
                .split(",")
                .map((x) => x.trim())
                .filter(Boolean)
                .slice(0, 6),
            });
          if (op === "material")
            r.materials.unshift({ ...base, body: str(b.body, 6000) });
          if (op === "session") {
            check(
              !b.link || new URL(b.link).protocol === "https:",
              "Tautan harus menggunakan HTTPS.",
            );
            r.sessions.push({
              ...base,
              start: num(b.start, 9e13, 1),
              minutes: num(b.minutes, 600, 1),
              link: b.link ? str(b.link, 500) : "",
              present: [],
            });
          }
          if (op === "exam") {
            check(
              !b.seb || /^[a-f\d]{64}$/i.test(b.key),
              "Config Key SEB harus berisi 64 digit heksadesimal.",
            );
            check(
              Array.isArray(b.qs) && b.qs.length && b.qs.length <= 80,
              "Isi 1–80 soal.",
            );
            const qs = b.qs.map((q) => {
              check(
                q.opts.length === 4 &&
                  new Set(q.opts.map((x) => x.trim())).size === 4,
                "Empat pilihan harus berbeda.",
              );
              return {
                q: str(q.q, 900),
                opts: q.opts.map((o) => str(o, 300)),
                correct: num(q.correct, 3),
              };
            });
            r.exams.unshift({
              ...base,
              start: num(b.start, 9e13, 1),
              end: num(b.end, 9e13, Math.max(now, +b.start) + 1),
              minutes: num(b.minutes, 300, 1),
              limit: num(b.limit, 10, 1),
              token: str(b.token, 40),
              key: b.seb ? b.key.toLowerCase() : "",
              cam: !!b.cam,
              qs,
            });
          }
          changed = true;
        } else if (op === "post") {
          check(cls);
          r.posts.unshift({
            id: uid(),
            c: cls.id,
            name: teacher ? cls.teacher : p.name,
            teacher,
            body: str(b.body, 1500),
            at: now,
          });
          changed = true;
        } else if (op === "attend") {
          const s = r.sessions.find((x) => x.id === b.id);
          check(
            !teacher &&
              s &&
              now >= s.start &&
              now <= s.start + s.minutes * 60000,
            "Di luar waktu presensi.",
          );
          if (!s.present.includes(me)) s.present.push(me);
          changed = true;
        } else if (op === "submit") {
          check(!teacher && t);
          const old = r.submissions.find((x) => x.u === me && x.t === t.id);
          check(
            (now <= t.due || t.late) && old?.score == null,
            "Pengumpulan sudah ditutup.",
          );
          const body = b.body ? str(b.body, 8000) : "";
          const attachment = upload || (!b.remove && old?.file) || undefined;
          check(body || attachment, "Tulis jawaban atau lampirkan berkas.");
          r.submissions = r.submissions.filter((x) => x !== old);
          r.submissions.unshift({
            t: t.id,
            u: me,
            at: now,
            body,
            file: attachment,
          });
          changed = true;
        } else if (op === "grade") {
          const sub = r.submissions.find((x) => x.u === u && x.t === t?.id);
          check(
            teacher &&
              sub &&
              b.points.length === t.rubric.length &&
              sub.at === b.at,
            "Jawaban telah diperbarui. Buka kembali.",
          );
          check(
            (sub.version ?? 0) === (b.version ?? 0),
            "Nilai sudah berubah. Muat ulang sebelum menilai kembali.",
          );
          check(
            b.points.every(
              (x) =>
                typeof x === "number" || (typeof x === "string" && x.trim()),
            ),
            "Semua kriteria wajib diisi.",
          );
          sub.version = (sub.version ?? 0) + 1;
          sub.points = b.points.map((x) => num(x));
          sub.score = Math.round(
            sub.points.reduce((x, y) => x + y) / sub.points.length,
          );
          sub.feedback = b.feedback ? str(b.feedback, 1500) : "";
          changed = true;
        } else if (op === "unlock" || op === "lock") {
          check(teacher && a && !a.done);
          a.locked = op === "lock";
          a.offenses = 0;
          a.log.push({
            at: now,
            body: a.locked ? "Dikunci pengajar" : "Dibuka pengajar",
          });
          changed = true;
        } else if (op === "monitor") {
          check(teacher && e?.cam);
          await db
            .prepare("DELETE FROM frames WHERE expires<=?")
            .bind(now)
            .run();
          const frames = {};
          for (const x of r.attempts.filter((x) => x.e === e.id && !x.done)) {
            const pic = await db
              .prepare("SELECT data FROM frames WHERE id=? AND expires>?")
              .bind(code + "/" + e.id + "/" + x.u, now)
              .first();
            if (pic) frames[x.u] = pic.data;
          }
          extra.frames = frames;
        } else if (
          ["start", "resume", "save", "event", "finish", "frame"].includes(op)
        ) {
          check(!teacher && e);
          if (e.key) {
            const header = req.headers.get("x-safeexambrowser-configkeyhash");
            check(
              (header && header === (await sha(req.url + e.key))) ||
                (b.ck &&
                  b.ck === (await sha(new URL(req.url).origin + "/" + e.key))),
              "Gunakan Safe Exam Browser dengan konfigurasi yang diberikan pengajar.",
            );
          }
          check(typeof b.device === "string" && b.device.length === 36);
          if (op === "start") {
            check(
              !a && now >= e.start && now < e.end,
              "Ujian belum dibuka atau sudah dikerjakan.",
            );
            check(
              b.number === p.number && b.token === e.token,
              "Nomor identitas atau token salah.",
            );
            check(
              !e.cam || b.consent === true,
              "Persetujuan kamera diperlukan.",
            );
            const att = {
              u: me,
              e: e.id,
              device: b.device,
              at: now,
              until: Math.min(now + e.minutes * 60000, e.end),
              answers: {},
              log: [],
              offenses: 0,
              seen: now,
              order: shuffle(
                e.qs.map((q, i) => ({ i, opts: shuffle([0, 1, 2, 3]) })),
              ),
            };
            r.attempts.push(att);
            extra.questions = questions(e, att);
            changed = true;
          } else {
            check(a && a.device === b.device, "Sesi terikat ke browser asal.");
            if (!a.done) {
              if (
                e.cam &&
                ["save", "finish"].includes(op) &&
                now - a.at > 18000 &&
                !a.locked
              ) {
                const frame = await db
                  .prepare(
                    "SELECT expires FROM frames WHERE id=? AND expires>?",
                  )
                  .bind(frameId, now)
                  .first();
                if (!frame) {
                  a.locked = true;
                  a.log.push({
                    at: now,
                    body: "Sinyal kamera tidak tersedia. Tinjau koneksi peserta.",
                  });
                }
              }
              if (op === "event") {
                a.log.push({ at: now, body: str(b.body, 140) });
                a.offenses++;
                if (a.offenses >= e.limit) a.locked = true;
              } else if (op === "frame") {
                check(
                  e.cam &&
                    /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{1,90000}$/.test(
                      b.pic,
                    ),
                );
                await db
                  .prepare("INSERT OR REPLACE INTO frames VALUES(?,?,?)")
                  .bind(frameId, b.pic, Math.min(a.until, now + 15000))
                  .run();
                return json({ ok: true });
              } else if (!a.locked) {
                if (op === "resume") extra.questions = questions(e, a);
                if (op === "save" || op === "finish") {
                  for (const [idx, v] of Object.entries(b.answers)) {
                    const entry = a.order[num(idx, e.qs.length - 1)];
                    a.answers[entry.i] = entry.opts[num(v, 3)];
                  }
                  if (op === "finish") {
                    finish(r, a);
                    if (e.cam)
                      await db
                        .prepare("DELETE FROM frames WHERE id=?")
                        .bind(frameId)
                        .run();
                  }
                }
              }
              a.seen = now;
              changed = true;
            }
          }
        } else check(false);
      }
      if (changed) {
        const data = JSON.stringify(r);
        check(
          new TextEncoder().encode(data).length < 1800000,
          "Kapasitas ruang penuh. Buat ruang baru.",
        );
        const res = await db
          .prepare("UPDATE rooms SET data=?,rev=rev+1 WHERE id=? AND rev=?")
          .bind(data, code, row.rev)
          .run();
        if (!res.meta.changes) {
          row = await get();
          continue;
        }
      }
      if (!teacher && !r.people[me].ok) return json({ pending: true, code });
      return json({ state: view(r, me, teacher, demo ? "" : code), ...extra });
    }
    throw Error("Server sibuk. Silakan ulangi.");
  } catch (err) {
    return json({
      error:
        err instanceof Error &&
        !/D1_|R2_|SQLITE|undefined|TypeError/.test(err.message)
          ? err.message
          : "Gagal memproses data. Silakan coba lagi.",
    });
  }
}
