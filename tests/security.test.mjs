import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { safeHref } from "../src/lib/safeUrl.ts";

function walkFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

test("safeHref permits safe URLs and blocks dangerous schemes", () => {
  assert.equal(safeHref("#about"), "#about");
  assert.equal(safeHref("#"), "#");
  assert.equal(safeHref("/projects"), "/projects");
  assert.equal(safeHref("https://instagram.com/5g15isaac"), "https://instagram.com/5g15isaac");
  assert.equal(safeHref("mailto:test@example.com"), "mailto:test@example.com");

  // Dangerous XSS & open-redirect vectors must fail closed to "#"
  assert.equal(safeHref("javascript:alert(1)"), "#");
  assert.equal(safeHref("  JaVaScRiPt:alert(document.cookie)"), "#");
  assert.equal(safeHref("\u0000javascript:alert(1)"), "#");
  assert.equal(safeHref("java\nscript:alert(1)"), "#");
  assert.equal(safeHref("data:text/html,<script>alert(1)</script>"), "#");
  assert.equal(safeHref("vbscript:msgbox(1)"), "#");
  assert.equal(safeHref("//evil.example/phish"), "#");
  assert.equal(safeHref("   "), "#");
});

test("production dist/index.html enforces strict CSP and referrer policy", () => {
  const html = readFileSync("dist/index.html", "utf8");
  assert.match(html, /<meta\s+name="referrer"\s+content="strict-origin-when-cross-origin"/i);

  const cspMatch = html.match(
    /<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i,
  );
  assert.ok(cspMatch, "Missing production Content-Security-Policy meta tag");
  const csp = cspMatch[1];

  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /script-src 'self'(?:;|$)/);
  assert.doesNotMatch(csp, /'unsafe-eval'/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /form-action 'none'/);
  assert.match(csp, /base-uri 'self'/);
  assert.match(csp, /upgrade-insecure-requests/);
});

test("production dist/ contains no exposed source maps", () => {
  const distFiles = walkFiles("dist");
  const mapFiles = distFiles.filter((f) => f.endsWith(".map"));
  assert.deepEqual(mapFiles, [], `Unexpected source map files in dist/: ${mapFiles.join(", ")}`);
});

test("production dist/_headers enforces Cloudflare Pages HTTP security headers", () => {
  const headers = readFileSync("dist/_headers", "utf8");
  assert.match(headers, /X-Frame-Options:\s*DENY/);
  assert.match(headers, /X-Content-Type-Options:\s*nosniff/);
  assert.match(headers, /Referrer-Policy:\s*strict-origin-when-cross-origin/);
  assert.match(headers, /Permissions-Policy:.*camera=\(\).*microphone=\(\).*geolocation=\(\).*payment=\(\)/);
  assert.match(headers, /Strict-Transport-Security:\s*max-age=31536000/);
  assert.match(headers, /Content-Security-Policy:.*default-src 'none'/);
  assert.match(headers, /Content-Security-Policy:.*frame-ancestors 'none'/);
  assert.match(headers, /Content-Security-Policy:.*script-src 'self'(?:;|$)/);
  assert.doesNotMatch(headers, /img-src[^;]*\bhttps:(?:;|\s|$)/);
  assert.doesNotMatch(headers, /style-src\s+[^;]*'unsafe-inline'/);
  assert.match(headers, /style-src-attr 'unsafe-inline'/);
});

test("production dist/ bundle contains no exposed secret patterns", () => {
  const distTextFiles = walkFiles("dist").filter((f) => /\.(html|js|css|txt|xml)$/.test(f));
  const secretPattern =
    /(AIza[0-9A-Za-z_-]{20,}|ghp_[0-9A-Za-z]{20,}|github_pat_[0-9A-Za-z_]{20,}|sk_live_[0-9A-Za-z]{16,}|AKIA[0-9A-Z]{16}|BEGIN [A-Z ]*PRIVATE KEY|service_role)/;

  for (const file of distTextFiles) {
    const content = readFileSync(file, "utf8");
    assert.equal(
      secretPattern.test(content),
      false,
      `Potential secret pattern detected in built asset ${file}`,
    );
  }
});

test("src/ contains zero unsafe DOM sinks and protects all target=_blank links", () => {
  const srcFiles = walkFiles("src").filter((f) => /\.(ts|tsx)$/.test(f));
  const forbiddenSink =
    /\b(dangerouslySetInnerHTML|innerHTML|outerHTML|document\.write|eval\s*\(|new\s+Function\s*\()/;

  for (const file of srcFiles) {
    const content = readFileSync(file, "utf8");
    assert.equal(
      forbiddenSink.test(content),
      false,
      `Forbidden DOM/code-execution sink detected in ${file}`,
    );

    const lines = content.split("\n");
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes('target="_blank"')) {
        const windowText = lines.slice(Math.max(0, i - 1), Math.min(lines.length, i + 3)).join(" ");
        assert.match(
          windowText,
          /rel="noopener noreferrer"/,
          `target="_blank" without rel="noopener noreferrer" in ${file}:${i + 1}`,
        );
      }
    }
  }
});
