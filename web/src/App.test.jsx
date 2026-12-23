// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import App from "./App.jsx";
import { useStore } from "./store.js";

const initialState = useStore.getState();

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn());
  vi.stubGlobal("URL", { createObjectURL: vi.fn(() => "blob:test"), revokeObjectURL: vi.fn() });
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  useStore.setState({ ...initialState, tutorial: false, toasts: [], loadWorkspace: () => new Promise(() => {}) }, true);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("estado del proyecto", () => {
  it("ofrece recargar y bloquea las copias normales cuando falla la carga", () => {
    useStore.setState({ loadFailed: true, storageError: "No se pudo cargar" });
    render(<App />);
    const alert = screen.getByRole("alert");
    expect(within(alert).getByRole("button", { name: "Recargar" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Guardar copia" })).toBeNull();
    expect(screen.getByText(/No se est\u00e1 guardando/)).toBeTruthy();
  });

  it("mantiene el estado de carga fallida despu\u00e9s de cerrar el aviso", () => {
    useStore.setState({ loadFailed: true, storageError: "No se pudo cargar" });
    render(<App />);
    fireEvent.click(within(screen.getByRole("alert")).getByRole("button", { name: "Cerrar" }));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText(/No se est\u00e1 guardando/)).toBeTruthy();
  });

  it("ofrece guardar una copia cuando falla el guardado", () => {
    useStore.setState({ saveFailed: true, storageError: "No se pudo guardar" });
    render(<App />);
    expect(screen.getByText(/No se guard\u00f3/)).toBeTruthy();
    expect(within(screen.getByRole("alert")).getByRole("button", { name: "Guardar copia" })).toBeTruthy();
  });

  it("prioriza la descarga da\u00f1ada y la conserva accesible tras cerrar", () => {
    localStorage.setItem("hs_workspace_corrupt", "datos da\u00f1ados");
    useStore.setState({ storageError: "Proyecto da\u00f1ado" });
    render(<App />);
    const buttons = within(screen.getByRole("alert")).getAllByRole("button");
    expect(buttons[0].textContent).toBe("Descargar la copia da\u00f1ada");
    expect(within(screen.getByRole("alert")).queryByRole("button", { name: "Guardar copia" })).toBeNull();
    fireEvent.click(within(screen.getByRole("alert")).getByRole("button", { name: "Cerrar" }));
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Copia da\u00f1ada" }));
    expect(URL.createObjectURL).toHaveBeenCalledOnce();
  });

  it("ofrece ambas copias si falla el guardado y hay datos dañados", () => {
    localStorage.setItem("hs_workspace_corrupt", "dañado");
    useStore.setState({ saveFailed: true, storageError: "No se pudo guardar" });
    render(<App />);
    const buttons = within(screen.getByRole("alert")).getAllByRole("button");
    expect(buttons.map((button) => button.textContent)).toEqual(["Descargar la copia dañada", "Guardar copia", "Cerrar"]);
    fireEvent.click(buttons[1]);
    expect(URL.createObjectURL).toHaveBeenCalledOnce();
  });

  it("muestra el guardado normal sin alerta", () => {
    useStore.setState({ lastSaved: "10:30", loadFailed: false, saveFailed: false, storageError: "" });
    render(<App />);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText(/Guardado \u2713 10:30/)).toBeTruthy();
  });

  it("permite enfocar con teclado la entrada Abrir", () => {
    render(<App />);
    const input = screen.getByLabelText("Abrir");
    expect(input.type).toBe("file");
    expect(input.classList.contains("hidden")).toBe(false);
    expect(getComputedStyle(input).display).not.toBe("none");
    expect(input.tabIndex).toBeGreaterThanOrEqual(0);
    input.focus();
    expect(document.activeElement).toBe(input);
  });
});


describe("inicio", () => {
  it("carga el ejemplo, hidrata y guarda cuando no existe proyecto", async () => {
    const loadWorkspace = vi.fn().mockResolvedValue(false);
    const loadExample = vi.fn().mockResolvedValue(true);
    const saveWorkspace = vi.fn();
    useStore.setState({ hydrated: false, loadWorkspace, loadExample, saveWorkspace });
    render(<App />);
    await waitFor(() => expect(saveWorkspace).toHaveBeenCalledOnce());
    expect(loadExample).toHaveBeenCalledOnce();
    expect(loadWorkspace.mock.invocationCallOrder[0]).toBeLessThan(loadExample.mock.invocationCallOrder[0]);
    expect(loadExample.mock.invocationCallOrder[0]).toBeLessThan(saveWorkspace.mock.invocationCallOrder[0]);
    expect(useStore.getState().hydrated).toBe(true);
  });
});


describe("textos por modo", () => {
  it.each([["1", /sin instalar nada/i, /sin internet/i], ["0", /sin internet/i, /sin instalar nada/i]])("muestra el texto de inicio y tutorial para modo %s", async (mode, expected, absent) => {
    vi.resetModules();
    vi.stubEnv("VITE_ONLINE", mode);
    const { Inicio } = await import("./sections.jsx");
    const { default: Tutorial } = await import("./Tutorial.jsx");
    const { useStore: modeStore } = await import("./store.js");
    modeStore.setState({ tutorial: true });
    render(<><Inicio /><Tutorial /></>);
    expect(screen.getAllByText(expected).length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText(absent)).toBeNull();
    vi.unstubAllEnvs();
  });

  it("hidrata y guarda aunque cargar el proyecto falle", async () => {
    const loadWorkspace = vi.fn().mockRejectedValue(new Error("falla"));
    const loadExample = vi.fn().mockResolvedValue(true);
    const saveWorkspace = vi.fn();
    useStore.setState({ hydrated: false, loadWorkspace, loadExample, saveWorkspace });
    render(<App />);
    await waitFor(() => expect(saveWorkspace).toHaveBeenCalledOnce());
    expect(useStore.getState().hydrated).toBe(true);
  });
});

describe("enlaces y avisos por modo", () => {
  it.each([["1", true], ["0", false]])("modo %s: enlace al descargable y aviso de internet", async (mode, online) => {
    vi.resetModules();
    vi.stubEnv("VITE_ONLINE", mode);
    const { default: ModeApp } = await import("./App.jsx");
    const { Generar } = await import("./sections.jsx");
    const { useStore: modeStore } = await import("./store.js");
    modeStore.setState({ hydrated: true, loadWorkspace: vi.fn().mockResolvedValue(true), saveWorkspace: vi.fn() });
    const { unmount } = render(<ModeApp />);
    const link = screen.queryByRole("link", { name: /versión para Windows/i });
    expect(Boolean(link)).toBe(online);
    if (online) expect(link.getAttribute("href")).toBe("https://horarios-escolares.geosdata.com/descargar");
    unmount();
    render(<Generar />);
    expect(Boolean(screen.queryByText(/Para generar se necesita internet/))).toBe(online);
    vi.unstubAllEnvs();
  });
});
