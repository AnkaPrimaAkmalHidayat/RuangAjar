"use client";
import React, { useState, useEffect, useRef } from "react";
import { ShieldCheck, Clock3, Camera, Maximize } from "lucide-react";
export default function Exam({ exam: e, call, me, person, set, exit }) {
  const [qs, Q] = use([]),
    [attempt, A] = use(null),
    [err, E] = use(""),
    [waiting, W] = use(false),
    [seconds, T] = use(0),
    [index, I] = use(0),
    [answers, U] = use({}),
    [ok, C] = use(false),
    [status, S] = use(""),
    [full, F] = use(false),
    [confirm, H] = use(false),
    [camera, V] = use(false);
  const vid = useRef(null),
    stream = useRef(null),
    end = useRef(0),
    latest = useRef({}),
    active = useRef(false),
    queue = useRef(Promise.resolve()),
    last = useRef(0),
    ck = useRef(""),
    camLast = useRef(0);
  const device = () =>
    sessionStorage.raDevice || (sessionStorage.raDevice = crypto.randomUUID());
  const send = (op, data = {}) =>
    call(op, { id: e.id, ck: ck.current, device: device(), ...data });
  function clean() {
    active.current = false;
    stream.current?.getTracks().forEach((t) => t.stop());
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  useEffect(() => () => clean(), []);
  function sync(x) {
    const a = x.state.attempts.find((y) => y.e === e.id);
    set(x.state);
    A(a);
    if (!a || a.done) {
      clean();
      return;
    }
    if (x.questions) {
      Q(x.questions);
      const data = {};
      x.questions.forEach((q, i) => {
        if (q.chosen >= 0) data[i] = q.chosen;
      });
      latest.current = data;
      U(data);
    }
    end.current = Date.now() + a.until - x.state.now;
    T(Math.max(0, Math.ceil((end.current - Date.now()) / 1000)));
    active.current = true;
  }
  async function cam() {
    try {
      E("");
      const media = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240 },
        audio: false,
      });
      if (!vid.current) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = media;
      vid.current.srcObject = media;
      await vid.current.play();
      V(true);
      media.getVideoTracks()[0].onended = () => {
        V(false);
        if (active.current) event("Kamera terputus", true);
      };
    } catch {
      E("Kamera tidak tersedia. Periksa izin dan koneksi kamera.");
    }
  }
  async function enter() {
    if (!document.fullscreenElement && !e.seb)
      await document.documentElement.requestFullscreen();
    F(true);
  }
  async function start(ev) {
    ev.preventDefault();
    W(true);
    E("");
    const fields = Object.fromEntries(new FormData(ev.target));
    try {
      await enter();
      const sec = window.SafeExamBrowser?.security;
      if (e.seb && sec) {
        if (!sec.configKey && sec.updateKeys)
          await new Promise((resolve) => {
            sec.updateKeys(resolve);
            setTimeout(resolve, 2000);
          });
        ck.current = sec.configKey || "";
      }
      const x = await send(e.resume ? "resume" : "start", {
        number: fields.number,
        token: fields.token || "",
        consent: ok,
      });
      sync(x);
    } catch (err) {
      E(
        !e.seb && !document.fullscreenElement
          ? "Browser ini tidak dapat masuk layar penuh. Gunakan laptop dengan dukungan layar penuh."
          : err.message,
      );
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } finally {
      W(false);
    }
  }
  function task(op, fields = {}) {
    const run = async () => {
      if (!active.current) return;
      try {
        const x = await send(op, fields);
        if (!active.current) return;
        sync(x);
        if (op === "save" && fields.answers === latest.current)
          S("Jawaban tersimpan");
        if (op === "event") E("Tercatat: " + fields.body);
        if (op === "finish") H(false);
      } catch (error) {
        S("Belum tersimpan");
        E("Sinkronisasi gagal. " + error.message);
      }
    };
    queue.current = queue.current.then(run, run);
    return queue.current;
  }
  function event(body, force = false) {
    if (!active.current || (!force && Date.now() - last.current < 1200)) return;
    last.current = Date.now();
    task("event", { body });
  }
  const running = !!attempt && !attempt.done,
    locked = attempt?.locked;
  useEffect(() => {
    if (!running) return;
    const fullscreen = () => {
      if (!document.fullscreenElement && !e.seb) {
        F(false);
        event("Keluar layar penuh");
      }
    };
    const vis = () => {
      if (document.hidden) event("Berpindah tab");
    };
    const blur = () => event("Jendela kehilangan fokus");
    const block = (ev) => {
      ev.preventDefault();
      event("Akses " + ev.type + " diblokir");
    };
    const keys = (ev) => {
      if (
        (ev.ctrlKey || ev.metaKey) &&
        ["c", "x", "v", "p", "s", "u"].includes(ev.key.toLowerCase())
      )
        block(ev);
    };
    const bindings = [
      [document, "visibilitychange", vis],
      [document, "fullscreenchange", fullscreen],
      [window, "blur", blur],
      [document, "copy", block],
      [document, "cut", block],
      [document, "paste", block],
      [document, "contextmenu", block],
      [document, "keydown", keys],
    ];
    bindings.forEach(([target, name, fn]) => target.addEventListener(name, fn));
    let pending = false;
    const poll = setInterval(() => {
      if (!pending) {
        pending = true;
        task(locked ? "resume" : "save", { answers: latest.current }).finally(
          () => (pending = false),
        );
      }
    }, 5000);
    const tick = setInterval(() => {
      const left = Math.max(0, Math.ceil((end.current - Date.now()) / 1000));
      T(left);
      if (!left && !pending) {
        pending = true;
        task("save", { answers: latest.current }).finally(
          () => (pending = false),
        );
      }
    }, 1000);
    return () => {
      clearInterval(poll);
      clearInterval(tick);
      bindings.forEach(([target, name, fn]) =>
        target.removeEventListener(name, fn),
      );
    };
  }, [running, locked]);
  useEffect(() => {
    if (!running || !e.cam || !camera) return;
    async function snap() {
      if (!active.current || !vid.current?.videoWidth) return;
      const c = document.createElement("canvas");
      c.width = 240;
      c.height = 180;
      c.getContext("2d").drawImage(vid.current, 0, 0, 240, 180);
      try {
        await send("frame", { pic: c.toDataURL("image/jpeg", 0.55) });
        camLast.current = Date.now();
      } catch {
        E("Pengiriman gambar gagal. Periksa koneksi kamera.");
      }
    }
    snap();
    const id = setInterval(snap, 6000);
    return () => clearInterval(id);
  }, [running, camera]);
  const time = [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
  const question = qs[index];
  return (
    <main className="exam">
      <section className="card">
        <div className="flex spread">
          <ShieldCheck />
          <h2>{e.title}</h2>
          {running && (
            <b className="pill blue">
              <Clock3 />
              {time}
            </b>
          )}
        </div>
        {e.cam && !attempt?.done && (
          <div className="info">
            {!running && (
              <label className="check">
                <input
                  type="checkbox"
                  checked={ok}
                  disabled={camera}
                  onChange={(ev) => C(ev.target.checked)}
                />
                Saya setuju gambar kamera dikirim ke pengajar setiap 6 detik
                selama ujian tanpa audio. Hanya gambar terbaru ditampilkan,
                hingga 15 detik. Jika tidak setuju, hubungi pengajar untuk
                alternatif.
              </label>
            )}
            <video ref={vid} autoPlay playsInline muted hidden={!camera} />
            {!camera && (
              <button className="secondary" disabled={!ok} onClick={cam}>
                <Camera />
                Aktifkan kamera
              </button>
            )}
          </div>
        )}
        {err && <p className="warning">{err}</p>}
        {!attempt ? (
          <form onSubmit={start}>
            <p>
              {person.name} • {e.count} soal • {e.minutes} menit
            </p>
            {!e.resume && (
              <>
                <label>
                  NIM atau NIS
                  <input
                    name="number"
                    required
                    placeholder={
                      me === "sample"
                        ? "Demo: " + person.number
                        : "Masukkan nomor induk"
                    }
                  />
                </label>
                {e.hasToken && (
                  <label>
                    Token ujian
                    <input name="token" required />
                  </label>
                )}
              </>
            )}
            <label className="check">
              <input type="checkbox" required />
              Saya mengerjakan ujian sendiri dan memahami aturan pengawasan.
            </label>
            <button
              className="primary"
              disabled={waiting || (e.cam && !camera)}
            >
              {waiting
                ? "Menyiapkan…"
                : e.resume
                  ? "Lanjutkan ujian"
                  : "Mulai ujian"}
            </button>
            <button type="button" disabled={waiting} onClick={exit}>
              Batal
            </button>
          </form>
        ) : attempt.done ? (
          <>
            <h2>Ujian selesai • Nilai {attempt.score}</h2>
            <p>Jawaban yang tersimpan telah dinilai.</p>
            <button className="primary" onClick={exit}>
              Kembali ke daftar ujian
            </button>
          </>
        ) : locked ? (
          <p>
            Sesi dikunci. Hubungi pengajar untuk peninjauan. Waktu tetap
            berjalan.
          </p>
        ) : !full ? (
          <button
            className="primary"
            onClick={() => enter().catch(() => E("Gagal masuk layar penuh."))}
          >
            <Maximize />
            Masuk layar penuh
          </button>
        ) : e.cam && !camera ? (
          <p>Hubungkan kembali kamera untuk melanjutkan.</p>
        ) : !seconds ? (
          <p>Waktu habis. Menyinkronkan hasil…</p>
        ) : (
          question && (
            <>
              <p>
                {Object.keys(answers).length} dari {qs.length} terjawab •{" "}
                {attempt.offenses}/{e.limit} pelanggaran • {status}
              </p>
              <div className="flex wrap">
                {qs.map((q, i) => (
                  <button
                    key={i}
                    className={
                      i === index
                        ? "primary"
                        : answers[i] != null
                          ? "secondary"
                          : "icon"
                    }
                    onClick={() => I(i)}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <article>
                <strong>
                  {index + 1}. {question.q}
                </strong>
                {question.opts.map((opt, j) => (
                  <label className="option" key={j}>
                    <input
                      type="radio"
                      name="answer"
                      checked={answers[index] === j}
                      onChange={() => {
                        const data = { ...latest.current, [index]: j };
                        latest.current = data;
                        U(data);
                        S("Menyimpan…");
                        task("save", { answers: data });
                      }}
                    />
                    {opt}
                  </label>
                ))}
              </article>
              <div className="flex spread">
                <button
                  className="secondary"
                  disabled={!index}
                  onClick={() => I(index - 1)}
                >
                  Sebelumnya
                </button>
                {index < qs.length - 1 ? (
                  <button className="primary" onClick={() => I(index + 1)}>
                    Selanjutnya
                  </button>
                ) : (
                  <button className="primary" onClick={() => H(true)}>
                    Selesai
                  </button>
                )}
              </div>
              {confirm && (
                <div className="info">
                  <p>
                    Kirim jawaban sekarang? Ada{" "}
                    {qs.length - Object.keys(answers).length} soal kosong.
                    Jawaban tidak dapat diubah setelah dikirim.
                  </p>
                  <div className="flex">
                    <button
                      className="primary"
                      onClick={() =>
                        task("finish", { answers: latest.current })
                      }
                    >
                      Ya, kirim
                    </button>
                    <button onClick={() => H(false)}>Periksa lagi</button>
                  </div>
                </div>
              )}
            </>
          )
        )}
      </section>
    </main>
  );
}
