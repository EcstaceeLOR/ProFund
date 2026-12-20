const test = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
const path = require("node:path");

function loadTs(relativePath) {
  const source = fs.readFileSync(path.join(process.cwd(), relativePath), "utf8");
  const js = ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 });
  const module = { exports: {} };
  const localRequire = (name) => {
    if (name === "@/lib/project-constants") return require("../src/lib/project-constants.ts");
    if (name === "@/lib/supabase/server") return { createClient: () => { throw new Error("Database access is outside parser tests."); } };
    return require(name);
  };
  new Function("module", "exports", "require", js)(module, module.exports, localRequire);
  return module.exports;
}

const { parseProjectInput } = loadTs("src/lib/project-input.ts");
const { parseVerificationInput } = loadTs("src/lib/verification.ts");

test("project input requires meaningful title, summary, and area", () => {
  assert.match(parseProjectInput({}).error, /title/);
  assert.match(parseProjectInput({ title: "Study", summary: "too short", researchArea: "Health", status: "draft" }).error, /summary/);
});

test("published projects require a described resource gap", () => {
  const input = { title: "Water quality mapping", summary: "A sufficiently detailed research summary for this project.", researchArea: "Health", status: "published", resourceGaps: [] };
  assert.match(parseProjectInput(input).error, /resource gap/);
  input.resourceGaps = [{ kind: "dataset", description: "Access to validated local water samples" }];
  assert.equal(parseProjectInput(input).input.status, "published");
});

test("project input limits and normalizes supporting records", () => {
  const parsed = parseProjectInput({ title: "Water quality mapping", summary: "A sufficiently detailed research summary for this project.", researchArea: "Health", status: "draft", resourceGaps: [{ kind: "bogus", description: "ignored" }, { kind: "dataset", description: " Sample data " }], milestones: [{ title: "Collect samples", status: "invalid" }] });
  assert.equal(parsed.input.resourceGaps.length, 1);
  assert.equal(parsed.input.resourceGaps[0].description, "Sample data");
  assert.equal(parsed.input.milestones[0].status, "planned");
});

test("verification input accepts secure evidence links and rejects malformed links", () => {
  const valid = { institution: "Example University", department: "Public Health", evidenceType: "student_id", evidenceUrl: "https://example.edu/evidence" };
  assert.equal(parseVerificationInput(valid).input.institution, "Example University");
  assert.match(parseVerificationInput({ ...valid, evidenceUrl: "javascript:alert(1)" }).error, /valid link/);
  assert.match(parseVerificationInput({ ...valid, evidenceType: "unknown" }).error, /evidence type/);
});
