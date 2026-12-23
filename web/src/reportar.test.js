// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(resolve(process.cwd(), "../landing/src/pages/reportar.astro"), "utf8");
const script = page.match(/<script is:inline>([\s\S]*?)<\/script>/)[1];

function run(search) {
  document.body.innerHTML = ["form-view", "ok-view", "err-banner", "tech-txt", "tech"].map((id) => `<div id="${id}"></div>`).join("") + '<input id="f-version"><textarea id="f-detalle"></textarea>';
  window.history.replaceState(null, "", "/reportar/" + search);
  new Function(script)();
  return document.getElementById("f-version").value;
}

describe("formulario de reporte", () => {
  it("guarda la versión con el modo de uso", () => {
    expect(run("?v=1.0.2&m=online")).toBe("1.0.2 (online)");
  });

  it("guarda solo la versión si no llega el modo", () => {
    expect(run("?v=1.0.2")).toBe("1.0.2");
  });
});
