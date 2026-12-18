// Verify that former submission URLs cannot send mail, even with SMTP configured.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { SMTPServer } from "smtp-server";
import { simpleParser } from "mailparser";

const NEXT_BIN = createRequire(import.meta.url).resolve("next/dist/bin/next");
const stopped = new WeakSet();

const SMTP_PORT = 2525;
const NOTIFY = "staff@alkeif.test";
const FROM = "ALKEIF Website <site@alkeif.test>";
const GUEST = "guest@example.org";
const XSS = `<script>alert("x")</script><img src=x onerror=alert(1)>`;

const received = [];
let failures = 0;
const check = (ok, label) => {
  console.log(`${ok ? "✓" : "✗"} ${label}`);
  if (!ok) failures++;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function startSmtp() {
  const server = new SMTPServer({
    authOptional: false,
    allowInsecureAuth: true,
    disabledCommands: ["STARTTLS"],
    onAuth: (auth, _session, cb) =>
      auth.username === "test-user" && auth.password === "test-pass" ? cb(null, { user: "test" }) : cb(new Error("bad auth")),
    onData: (stream, _session, cb) => {
      simpleParser(stream)
        .then((mail) => {
          received.push(mail);
          cb();
        })
        .catch(cb);
    },
  });
  return new Promise((resolve) => server.listen(SMTP_PORT, "127.0.0.1", () => resolve(server)));
}

function startNext(port, env) {
  let log = "";
  // Run Next's CLI with this same node binary — no npx/shell wrapper, so
  // killing `child` really stops the server (on Windows, killing an npx
  // wrapper leaves the server running and holding the port).
  const child = spawn(process.execPath, [NEXT_BIN, "start", "-H", "127.0.0.1", "-p", String(port)], {
    env: { ...process.env, ...env },
  });
  child.on("exit", (code) => {
    if (code && code !== 0 && !stopped.has(child)) console.error(`next start on ${port} exited with ${code}:\n${log}`);
  });
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));
  return { child, getLog: () => log };
}

function stopNext(child) {
  stopped.add(child);
  child.kill();
}

async function waitFor(url) {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      /* not up yet */
    }
    await sleep(1000);
  }
  throw new Error(`server at ${url} did not start`);
}

let ipCounter = 1;
async function post(base, path, body) {
  const res = await fetch(base + path, {
    method: "POST",
    headers: { "content-type": "application/json", "x-real-ip": `10.9.0.${ipCounter++}` },
    body: JSON.stringify(body),
  });
  return { status: res.status, json: await res.json().catch(() => null) };
}

const nextWeek = new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10);
const reservation = { date: nextWeek, time: "21:00", partySize: 4, name: `Sam ${XSS}`, phone: "+1 702 555 0100", email: GUEST, notes: `Window seat please\n${XSS}`, locale: "en" };
const contact = { name: "Lina", email: GUEST, phone: "", subject: "General", message: `Hello!\n${XSS}`, locale: "en" };
const privateDining = { name: "Omar", company: "Acme", email: GUEST, phone: "7025550101", eventType: "Birthday", preferredDate: "Flexible", guestCount: "20", budget: "", details: XSS, contactMethod: "Email", locale: "en" };

const smtpEnv = {
  TRUSTED_IP_HEADER: "x-real-ip",
  SMTP_HOST: "127.0.0.1",
  SMTP_PORT: String(SMTP_PORT),
  SMTP_SECURE: "false",
  SMTP_USER: "test-user",
  SMTP_PASS: "test-pass",
  EMAIL_FROM: FROM,
  NOTIFY_EMAIL: NOTIFY,
};

const smtp = await startSmtp();
const origin = "http://127.0.0.1:3101";
const server = startNext(3101, smtpEnv);
try {
  await waitFor(origin);
  for (const [path, body] of [
    ["/api/reservations", reservation],
    ["/api/contact", contact],
    ["/api/private-dining", privateDining],
  ]) {
    const response = await post(origin, path, body);
    check(response.status === 403, path + " refuses submissions");
  }
  await sleep(300);
  check(received.length === 0, "No messages sent");
} finally {
  stopNext(server.child);
  await new Promise(resolve => smtp.close(resolve));
}

console.log(failures === 0 ? "\nAll email checks passed." : `\n${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
