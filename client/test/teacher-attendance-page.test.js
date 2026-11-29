
import "./helpers/browser-stubs.js";
import { test, describe, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { initI18n, setLanguage } from "../js/i18n.js";
import { renderTeacherAttendance } from "../js/pages/teacher-attendance.js";

// ---------- fake network ----------------------------------------------------

const fileFetch = globalThis.fetch; // browser-stubs' version, still used for locales

let server;
function resetServer(report) {
    server = { report, failSave: false, failExport: false, requests: [] };
}

function reply(ok, status, body) {
    return {
        ok,
        status,
        statusText: ok ? "OK" : "Bad Request",
        headers: { get: () => (body instanceof Blob ? "application/octet-stream" : "application/json") },
        json: async () => body,
        text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
        blob: async () => (body instanceof Blob ? body : new Blob([JSON.stringify(body)])),
        arrayBuffer: async () => new ArrayBuffer(0),
    };
}

globalThis.fetch = async (url, init = {}) => {
    const href = String(url);
    if (href.startsWith("file:")) return fileFetch(url, init);
    const method = (init.method || "GET").toUpperCase();
    server.requests.push({ url: href, method, body: init.body });
    if (/export|xlsx|excel/i.test(href)) {
        return server.failExport ? reply(false, 500, { message: "export failed" }) : reply(true, 200, new Blob(["x"]));
    }
    if (method !== "GET") {
        server.onSave?.();
        if (server.failSave) return reply(false, 404, { message: "Student not found." });
        return reply(true, 200, { status: server.savedStatus ?? JSON.parse(init.body).status });
    }
    return reply(true, 200, server.report);
};

// ---------- fake dom --------------------------------------------------------

// enough for downloadBlob in ui.js, whichever way it triggers the download
URL.createObjectURL ??= () => "blob:test";
URL.revokeObjectURL ??= () => {};
function fakeElement() {
    const handlers = {};
    const el = {
        innerHTML: "",
        textContent: "",
        value: "",
        hidden: false,
        disabled: false,
        className: "",
        style: {},
        dataset: {},
        classList: { add() {}, remove() {}, toggle() {}, contains: () => false, replace() {} },
        setAttribute() {},
        removeAttribute() {},
        appendChild() {},
        remove() {},
        click() {},
        focus() {},
        addEventListener: (type, fn) => (handlers[type] = fn),
        fire: (type, event) => handlers[type](event),
    };
    return el;
}
document.createElement = () => fakeElement();
document.body = fakeElement();

/** a container that hands out one fake element per selector */
function fakeContainer() {
    const elements = {};
    const classes = new Set(["sm:max-w-lg"]);
    const container = fakeElement();
    container.classes = classes;
    container.classList.replace = (from, to) => {
        classes.delete(from);
        classes.add(to);
    };
    container.el = (selector) => {
        if (!elements[selector]) {
            elements[selector] = fakeElement();
            if (selector === "#editor") elements[selector].hidden = true; // <form hidden>
        }
        return elements[selector];
    };
    container.querySelector = container.el;
    return container;
}

// ---------- test data -------------------------------------------------------

const sessions = [
    { id: 11, seqNo: 1, startedAt: "2026-01-12T10:00:00Z" },
    { id: 12, seqNo: 2, startedAt: "2026-01-19T10:00:00Z" },
];
const makeReport = () => ({
    courseName: "Math <101>",
    sessions,
    students: [
        { id: 1, name: "Anni", statuses: ["present", "late"], attended: 2 },
        { id: 2, name: "Sofia", statuses: ["absent", "excused"], attended: 0 },
    ],
});

/** the event the table's click handler sees for a click on one cell */
const cellClick = (studentId, sessionId) => ({
    target: { closest: () => ({ dataset: { student: String(studentId), session: String(sessionId) } }) },
});
const submit = { preventDefault() {} };

async function open(report = makeReport()) {
    resetServer(report);
    const container = fakeContainer();
    const cleanup = await renderTeacherAttendance(container, new URLSearchParams("courseId=5"));
    return { container, cleanup, table: container.el("#table"), editor: container.el("#editor") };
}

before(async () => {
    await initI18n();
    await setLanguage("en");
});

beforeEach(() => resetServer(makeReport()));

// ---------- tests -----------------------------------------------------------

describe("rendering", () => {
    test("loads the course and shows the table", async () => {
        const { container, table } = await open();
        assert.match(server.requests[0].url, /5/); // asked for course 5
        assert.match(container.innerHTML, /Math &lt;101&gt;/); // escaped
        assert.match(table.innerHTML, /<table/);
        assert.match(table.innerHTML, /Anni/);
        assert.match(table.innerHTML, /Sofia/);
        assert.equal(table.innerHTML.match(/data-student=/g).length, 4); // 2 students x 2 sessions
        assert.match(table.innerHTML, /2 ?\/ ?2|2.*2/); // attended 2 of 2 for Anni
    });

    test("widens the page, and cleanup puts the narrow width back", async () => {
        const { container, cleanup } = await open();
        assert.ok(container.classes.has("sm:max-w-4xl"));
        assert.ok(!container.classes.has("sm:max-w-lg"));
        cleanup();
        assert.ok(container.classes.has("sm:max-w-lg"));
        assert.ok(!container.classes.has("sm:max-w-4xl"));
    });

    test("shows the edit hint only when there is something to edit", async () => {
        const full = await open();
        assert.match(full.container.innerHTML, /text-xs text-slate-500">[^<]+<\/p>\s*<div id="table"/);
        const empty = await open({ ...makeReport(), students: [] });
        assert.doesNotMatch(empty.container.innerHTML, /mb-3 text-xs text-slate-500/);
    });

    test("no students: a note instead of the table", async () => {
        const { table } = await open({ ...makeReport(), students: [] });
        assert.doesNotMatch(table.innerHTML, /<table/);
        assert.match(table.innerHTML, /<p class="text-slate-500 text-sm">/);
    });

    test("no sessions: a note instead of the table", async () => {
        const { table } = await open({ ...makeReport(), sessions: [] });
        assert.doesNotMatch(table.innerHTML, /<table/);
        assert.match(table.innerHTML, /<p class="text-slate-500 text-sm">/);
    });
});

describe("editing a cell", () => {
    test("clicking a cell opens the editor on its current status", async () => {
        const { container, table, editor } = await open();
        table.fire("click", cellClick(1, 12));
        assert.equal(editor.hidden, false);
        assert.equal(container.el("#editor-status").value, "late");
        assert.match(container.el("#editor-title").textContent, /Anni/);
    });

    test("a status the ui doesn't know shows as absent in the editor", async () => {
        const report = makeReport();
        report.students[0].statuses[0] = "weird";
        const { container, table } = await open(report);
        table.fire("click", cellClick(1, 11));
        assert.equal(container.el("#editor-status").value, "absent");
    });

    test("clicks that aren't on a status button are ignored", async () => {
        const { container, table, editor } = await open();
        table.fire("click", { target: { closest: () => null } });
        assert.equal(editor.hidden, true);
        assert.equal(container.el("#editor-title").textContent, "");
    });

    test("clicks on an unknown student or session are ignored", async () => {
        const { table, editor } = await open();
        table.fire("click", cellClick(99, 11));
        table.fire("click", cellClick(1, 99));
        assert.equal(editor.hidden, true);
    });

    test("cancel closes the editor and a later submit does nothing", async () => {
        const { container, table, editor } = await open();
        table.fire("click", cellClick(1, 11));
        container.el("#editor-cancel").fire("click");
        assert.equal(editor.hidden, true);
        const before = server.requests.length;
        await editor.fire("submit", submit);
        assert.equal(server.requests.length, before);
    });

    test("save sends the new status, updates the table and closes the editor", async () => {
        const { container, table, editor } = await open();
        table.fire("click", cellClick(1, 11));
        container.el("#editor-status").value = "absent";
        let prevented = false;
        await editor.fire("submit", { preventDefault: () => (prevented = true) });
        assert.ok(prevented);
        const save = server.requests.at(-1);
        assert.notEqual(save.method, "GET");
        assert.match(save.url, /11/); // the session
        assert.equal(JSON.parse(save.body).status, "absent");
        assert.equal(editor.hidden, true);
        assert.equal(container.el("#editor-save").disabled, false);
        assert.match(table.innerHTML, /1 ?\/ ?2|1.*2/); // Anni is now 1 of 2
    });

    test("a failed save keeps the editor open and the button usable", async () => {
        const { container, table, editor } = await open();
        table.fire("click", cellClick(1, 11));
        server.failSave = true;
        await editor.fire("submit", submit);
        assert.equal(editor.hidden, false);
        assert.equal(container.el("#editor-save").disabled, false);
    });
});

describe("export", () => {
    test("requests the export and re-enables the button", async () => {
        const { container } = await open();
        await container.el("#export-btn").fire("click");
        assert.ok(server.requests.some((r) => /export|xlsx|excel/i.test(r.url)));
        assert.equal(container.el("#export-btn").disabled, false);
    });

    test("a failed export re-enables the button too", async () => {
        const { container } = await open();
        server.failExport = true;
        await container.el("#export-btn").fire("click");
        assert.equal(container.el("#export-btn").disabled, false);
    });
});

describe("the cell editor wiring", () => {
    test("clicking a different cell moves the editor to that cell", async () => {
        const { container, table, editor } = await open();
        table.fire("click", cellClick(1, 11));
        table.fire("click", cellClick(2, 12));
        assert.match(container.el("#editor-title").textContent, /Sofia/);
        assert.equal(container.el("#editor-status").value, "excused");
        container.el("#editor-status").value = "present";
        await editor.fire("submit", submit);
        const save = server.requests.at(-1);
        assert.match(save.url, /12/); // saved session 12, not 11
        assert.equal(JSON.parse(save.body).status, "present");
    });

    test("the save button is disabled while the request is in flight", async () => {
        const { container, table, editor } = await open();
        table.fire("click", cellClick(1, 11));
        let disabledDuring = null;
        server.onSave = () => (disabledDuring = container.el("#editor-save").disabled);
        await editor.fire("submit", submit);
        assert.equal(disabledDuring, true);
        assert.equal(container.el("#editor-save").disabled, false);
    });

    test("the table shows the status the server returned, not the one requested", async () => {
        const { container, table, editor } = await open();
        table.fire("click", cellClick(2, 11)); // Sofia, session 1: absent
        container.el("#editor-status").value = "present";
        server.savedStatus = "late"; // server decided otherwise
        await editor.fire("submit", submit);
        assert.equal(editor.hidden, true);
        assert.match(table.innerHTML, /1 ?\/ ?2|1.*2/); // late counts as attended: Sofia 1 of 2
    });

    test("after a successful save the editor is reset, so a second submit does nothing", async () => {
        const { table, editor } = await open();
        table.fire("click", cellClick(1, 11));
        await editor.fire("submit", submit);
        const count = server.requests.length;
        await editor.fire("submit", submit);
        assert.equal(server.requests.length, count);
    });

    test("after a failed save the same edit can be retried", async () => {
        const { table, editor } = await open();
        table.fire("click", cellClick(1, 11));
        server.failSave = true;
        await editor.fire("submit", submit);
        assert.equal(editor.hidden, false);
        server.failSave = false;
        await editor.fire("submit", submit);
        assert.equal(editor.hidden, true);
    });

    test("a cell whose student is unknown does not open the editor", async () => {
        const { table, editor } = await open();
        table.fire("click", cellClick(99, 11)); // student missing, session exists
        assert.equal(editor.hidden, true);
    });

    test("a cell whose session is unknown does not open the editor", async () => {
        const { table, editor } = await open();
        table.fire("click", cellClick(1, 99)); // student exists, session missing
        assert.equal(editor.hidden, true);
    });
});
