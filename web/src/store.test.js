import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let storage;

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  const values = new Map();
  storage = {
    getItem: vi.fn((key) => values.has(key) ? values.get(key) : null),
    setItem: vi.fn((key, value) => values.set(key, String(value))),
    removeItem: vi.fn((key) => values.delete(key)),
  };
  vi.stubGlobal("localStorage", storage);
  vi.stubGlobal("fetch", vi.fn());
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

async function store(online) {
  vi.stubEnv("VITE_ONLINE", online ? "1" : "0");
  const { useStore, ONLINE } = await import("./store.js");
  expect(ONLINE).toBe(online);
  return useStore;
}

const response = (status, data) => ({ ok: status >= 200 && status < 300, status, json: async () => data });

describe("workspace", () => {
  it("saves and loads an online workspace", async () => {
    const s = await store(true);
    s.setState({ hydrated: true, groups: ["A"] });
    await s.getState().saveWorkspace();
    expect(JSON.parse(storage.getItem("hs_workspace")).data.n1.groups).toEqual(["A"]);
    s.setState({ groups: [] });
    expect(await s.getState().loadWorkspace()).toBe(true);
    expect(s.getState().groups).toEqual(["A"]);
  });

  it.each(["{bad", "", JSON.stringify({ levels: [], data: {} })])("preserves invalid online data %j", async (raw) => {
    const s = await store(true);
    storage.setItem("hs_workspace", raw);
    expect(await s.getState().loadWorkspace()).toBe(false);
    expect(storage.getItem("hs_workspace_corrupt")).toBe(raw);
    expect(storage.getItem("hs_workspace")).toBeNull();
    expect(s.getState().storageError).toMatch(/ejemplo/i);
    expect(s.getState().loadFailed).toBe(false);
    expect(await s.getState().loadExample()).toBe(true);
  });

  it("blocks saving if the corrupt copy cannot be written, and recovers by importing", async () => {
    const s = await store(true);
    storage.setItem("hs_workspace", "broken");
    const setItem = storage.setItem.getMockImplementation();
    storage.setItem.mockImplementation((key, value) => {
      if (key === "hs_workspace_corrupt") throw new Error("quota");
      return setItem(key, value);
    });
    expect(await s.getState().loadWorkspace()).toBe(false);
    expect(s.getState().loadFailed).toBe(true);
    expect(s.getState().storageError).toMatch(/abre una copia/i);
    s.getState().dismissStorageError();
    expect(s.getState().loadFailed).toBe(true);
    s.setState({ hydrated: true });
    storage.setItem.mockClear();
    await s.getState().saveWorkspace();
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(storage.getItem("hs_workspace")).toBe("broken");
    const project = s.getState().buildWorkspace();
    expect(await s.getState().importProject({ text: async () => JSON.stringify(project) })).toBe(true);
    expect(s.getState().loadFailed).toBe(false);
    expect(s.getState().storageError).toBe("");
    expect(JSON.parse(storage.getItem("hs_workspace"))).toEqual(project);
  });

  it("downloads the original when writing the damaged copy fails", async () => {
    const s = await store(true);
    const raw = "{broken";
    storage.setItem("hs_workspace", raw);
    const setItem = storage.setItem.getMockImplementation();
    storage.setItem.mockImplementation((key, value) => {
      if (key === "hs_workspace_corrupt") throw new Error("quota");
      return setItem(key, value);
    });
    expect(await s.getState().loadWorkspace()).toBe(false);
    expect(s.getState().loadFailed).toBe(true);
    const anchor = { click: vi.fn() };
    const createObjectURL = vi.fn(() => "blob:test");
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL: vi.fn() });
    vi.stubGlobal("document", { createElement: vi.fn(() => anchor) });
    s.getState().exportDamagedCopy();
    expect(await createObjectURL.mock.calls[0][0].text()).toBe(raw);
    expect(anchor.download).toBe("proyecto-danado.json");
    expect(anchor.click).toHaveBeenCalledOnce();
  });

  it("handles an empty online workspace", async () => {
    const s = await store(true);
    expect(await s.getState().loadWorkspace()).toBe(false);
    expect(s.getState().loadFailed).toBe(false);
    expect(s.getState().storageError).toBe("");
  });

  it("blocks exe saves after a load failure and recovers through import", async () => {
    const s = await store(false);
    fetch.mockResolvedValueOnce(response(500));
    expect(await s.getState().loadWorkspace()).toBe(false);
    expect(fetch).toHaveBeenCalledWith("/api/workspace");
    expect(s.getState().loadFailed).toBe(true);
    expect(s.getState().storageError).toMatch(/^No se pudo cargar el proyecto.*abre una copia guardada/i);
    s.setState({ hydrated: true });
    await s.getState().saveWorkspace();
    expect(fetch).toHaveBeenCalledTimes(1);
    fetch.mockResolvedValueOnce(response(200));
    const project = s.getState().buildWorkspace();
    expect(await s.getState().importProject({ text: async () => JSON.stringify(project) })).toBe(true);
    expect(s.getState().loadFailed).toBe(false);
    expect(fetch.mock.calls[1][1].method).toBe("PUT");
  });

  it("reports a failed PUT and clears the error after a successful retry", async () => {
    const s = await store(false);
    s.setState({ hydrated: true });
    fetch.mockResolvedValueOnce(response(500)).mockResolvedValueOnce(response(200));
    await s.getState().saveWorkspace();
    expect(s.getState().storageError).toMatch(/^No se pudo guardar/);
    expect(s.getState().lastSaved).toBeNull();
    expect(s.getState().saveFailed).toBe(true);
    s.getState().dismissStorageError();
    expect(s.getState().saveFailed).toBe(true);
    await s.getState().saveWorkspace();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch.mock.calls.every(([, options]) => options.method === "PUT")).toBe(true);
    expect(s.getState().storageError).toBe("");
    expect(s.getState().lastSaved).toBeTruthy();
    expect(s.getState().saveFailed).toBe(false);
  });

  it("reports an unexpected exe workspace format and blocks writes", async () => {
    const s = await store(false);
    fetch.mockResolvedValueOnce(response(200, { data: {} }));
    expect(await s.getState().loadWorkspace()).toBe(false);
    expect(s.getState().loadFailed).toBe(true);
    expect(s.getState().storageError).toMatch(/^No se pudo cargar el proyecto/i);
    s.setState({ hydrated: true });
    await s.getState().saveWorkspace();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each(["broken {", ""])("downloads the damaged copy unchanged: %j", async (raw) => {
    const s = await store(true);
    storage.setItem("hs_workspace_corrupt", raw);
    const anchor = { click: vi.fn() };
    const createObjectURL = vi.fn(() => "blob:test");
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL: vi.fn() });
    vi.stubGlobal("document", { createElement: vi.fn(() => anchor) });
    s.getState().exportDamagedCopy();
    expect(await createObjectURL.mock.calls[0][0].text()).toBe(raw);
    expect(anchor.download).toBe("proyecto-danado.json");
    expect(anchor.click).toHaveBeenCalledOnce();
  });

  it("reports a missing damaged copy", async () => {
    const s = await store(true);
    s.getState().exportDamagedCopy();
    expect(s.getState().toasts.at(-1).message).toMatch(/no se encontró la copia dañada/i);
  });

  it("moves a class in group and teacher grids", async () => {
    const s = await store(true);
    const cell = { teacher: "Ana", subject: "Arte", roomType: "Aula" };
    s.setState({ rooms: [{ type: "Aula", cap: 1 }], result: {
      days: ["Lun"], periodsPerDay: 2,
      byGroup: { G: { grid: [[cell, null]], holes: 0 } },
      byTeacher: { Ana: { grid: [[{ subject: "Arte", roomType: "Aula", group: "G" }, null]] } },
    } });
    s.getState().moveClass("G", 0, 0, 0, 1);
    expect(s.getState().result.byGroup.G.grid).toEqual([[null, cell]]);
    expect(s.getState().result.byTeacher.Ana.grid).toEqual([[null, { subject: "Arte", roomType: "Aula", group: "G" }]]);
  });

});

describe("solve and example", () => {
  it("preserves the previous result on LIMIT", async () => {
    const s = await store(true);
    const previous = { status: "OPTIMAL" };
    s.setState({ result: previous });
    fetch.mockResolvedValueOnce(response(200, { status: "LIMIT", message: "x" }));
    await s.getState().solve();
    expect(fetch.mock.calls[0][0]).toBe("/api/solve");
    expect(s.getState().error).toBe("x");
    expect(s.getState().result).toBe(previous);
    expect(s.getState().solving).toBe(false);
  });

  it("clears the previous result and reports INVALID problems", async () => {
    const s = await store(true);
    s.setState({ result: { status: "OPTIMAL" } });
    fetch.mockResolvedValueOnce(response(200, { status: "INVALID", message: "Datos inválidos", problems: ["grupo ausente"] }));
    await s.getState().solve();
    expect(s.getState().result).toBeNull();
    expect(s.getState().error).toContain("grupo ausente");
    expect(s.getState().error).toContain("Datos inválidos");
    expect(s.getState().solving).toBe(false);
  });

  it.each(["invalid JSON", "HTTP error"])("reports an unexpected response: %s", async (kind) => {
    const s = await store(true);
    fetch.mockResolvedValueOnce(kind === "invalid JSON" ? { ok: true, json: async () => { throw new Error("bad JSON"); } } : response(503, {}));
    await s.getState().solve();
    expect(s.getState().error).toBe("El servidor no respondi\u00f3 bien. Intenta de nuevo en un momento.");
    expect(s.getState().result).toBeNull();
  });

  it.each(["INFEASIBLE", "ERROR", "TIMEOUT"])("clears the previous result for %s", async (status) => {
    const s = await store(true);
    s.setState({ result: { status: "OPTIMAL" } });
    fetch.mockResolvedValue(response(200, { status, message: "Intenta de nuevo" }));
    await s.getState().solve();
    expect(fetch).toHaveBeenCalledTimes(status === "TIMEOUT" ? 2 : 1);
    expect(s.getState().result).toBeNull();
    expect(s.getState().error).toBe("Intenta de nuevo");
  });

  it.each([[false, "Parece que no tienes conexión a internet. Revisa tu conexión e inténtalo de nuevo."], [true, "No pudimos conectar con el servidor. Puede estar ocupado: intenta de nuevo en un momento."]])("reports connection state %s", async (online, message) => {
    vi.stubGlobal("navigator", { onLine: online });
    const s = await store(true);
    fetch.mockRejectedValueOnce(new Error("network"));
    await s.getState().solve();
    expect(s.getState().error).toBe(message);
  });

  it("keeps the previous result when the connection fails", async () => {
    const s = await store(true);
    const previous = { status: "OPTIMAL" };
    s.setState({ result: previous });
    fetch.mockRejectedValueOnce(new Error("network"));
    await s.getState().solve();
    expect(s.getState().error).toBe("No pudimos conectar con el servidor. Puede estar ocupado: intenta de nuevo en un momento.");
    expect(s.getState().result).toBe(previous);
  });

  it.each([[true, "online"], [false, "exe"]])("uses the configured API and report mode %s", async (online, mode) => {
    vi.stubEnv("VITE_API_URL", "https://api.example.test");
    const s = await store(online);
    const { reportUrl } = await import("./store.js");
    fetch.mockResolvedValueOnce(response(200, { status: "LIMIT", message: "retry" }));
    await s.getState().solve();
    expect(fetch.mock.calls[0][0]).toBe("https://api.example.test/api/solve");
    expect(new URL(reportUrl()).searchParams.get("m")).toBe(mode);
  });

  it("keeps the damaged copy after a successful import", async () => {
    const s = await store(true);
    s.setState({ hydrated: true });
    storage.setItem("hs_workspace_corrupt", "bad");
    const project = s.getState().buildWorkspace();
    expect(await s.getState().importProject({ text: async () => JSON.stringify(project) })).toBe(true);
    expect(storage.getItem("hs_workspace_corrupt")).toBe("bad");
  });

  it.each(["", "{bad", "{}"])("reports invalid imports and keeps the damaged copy: %j", async (raw) => {
    const s = await store(true);
    storage.setItem("hs_workspace_corrupt", "damaged");
    expect(await s.getState().importProject({ text: async () => raw })).toBe(false);
    expect(storage.getItem("hs_workspace_corrupt")).toBe("damaged");
    expect(s.getState().toasts.at(-1).kind).toBe("error");
  });

  it("keeps the damaged copy when saving the imported project fails", async () => {
    const s = await store(true);
    s.setState({ hydrated: true });
    storage.setItem("hs_workspace_corrupt", "damaged");
    const project = s.getState().buildWorkspace();
    storage.setItem.mockImplementation(() => { throw new Error("quota"); });
    expect(await s.getState().importProject({ text: async () => JSON.stringify(project) })).toBe(true);
    expect(storage.getItem("hs_workspace_corrupt")).toBe("damaged");
    expect(s.getState().storageError).toMatch(/Guarda una copia/);
  });

  it("loads the bundled example without a network", async () => {
    const s = await store(true);
    fetch.mockRejectedValue(new Error("offline"));
    expect(await s.getState().loadExample()).toBe(true);
    expect(s.getState().levels.length).toBeGreaterThan(0);
    expect(s.getState().tasks.length).toBeGreaterThan(0);
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("renombrar referencias", () => {
  const base = () => ({
    teachers: [{ name: "Mat-1" }, { name: "Mat-2" }],
    subjects: [{ name: "Fisica", allowedRoomTypes: [] }],
    groups: ["6-1", "7-1"],
    tasks: [
      { teacher: "Mat-1", subject: "Fisica", group: "6-1", weekly: 3 },
      { teacher: "Mat-2", subject: "Fisica", group: "7-1", weekly: 3 },
    ],
  });

  const type = (s, list, i, steps) => {
    const from = list === "groups" ? s.getState()[list][i] : s.getState()[list][i].name;
    steps.forEach((v) => s.getState().setName(list, i, v));
    s.getState().commitRename(list, i, from);
  };

  it("renombrar un docente, una materia o un grupo actualiza sus cargas al salir del campo", async () => {
    const s = await store(true);
    s.setState(base());
    type(s, "teachers", 0, ["Mat-1X", "Ana"]);
    type(s, "subjects", 0, ["Física"]);
    type(s, "groups", 0, ["6-A"]);
    const { tasks, teachers, groups } = s.getState();
    expect(teachers[0].name).toBe("Ana");
    expect(groups[0]).toBe("6-A");
    expect(tasks[0]).toMatchObject({ teacher: "Ana", subject: "Física", group: "6-A" });
    expect(tasks[1]).toMatchObject({ teacher: "Mat-2", subject: "Física", group: "7-1" });
  });

  it("borrar el nombre completo y escribir otro conserva las cargas", async () => {
    const s = await store(true);
    s.setState(base());
    type(s, "teachers", 0, ["", "N", "Nuevo"]);
    expect(s.getState().tasks[0].teacher).toBe("Nuevo");
    expect(s.getState().preflight().orphans).toEqual([]);
  });

  it("pasar por un nombre existente mientras se escribe no mezcla cargas", async () => {
    const s = await store(true);
    s.setState(base());
    type(s, "teachers", 1, ["Mat-", "Mat-1", "Mat-10"]);
    expect(s.getState().tasks[0].teacher).toBe("Mat-1");
    expect(s.getState().tasks[1].teacher).toBe("Mat-10");
  });

  it("no mueve cargas si el nombre final ya existe o queda vacío", async () => {
    const s = await store(true);
    s.setState(base());
    type(s, "teachers", 0, ["Mat-2"]);
    expect(s.getState().tasks.map((t) => t.teacher)).toEqual(["Mat-1", "Mat-2"]);
    s.setState(base());
    type(s, "teachers", 0, [""]);
    expect(s.getState().tasks[0].teacher).toBe("Mat-1");
  });

  it("el chequeo previo marca cargas con nombres que no existen", async () => {
    const s = await store(true);
    s.setState({ ...base(), teachers: [{ name: "Mat-2" }] });
    const pf = s.getState().preflight();
    expect(pf.orphans).toEqual([{ teacher: "Mat-1", subject: "Fisica", group: "6-1", missing: ["docente «Mat-1»"] }]);
    expect(pf.errors).toBeGreaterThan(0);
  });
});
