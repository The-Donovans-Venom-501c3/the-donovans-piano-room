const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test, afterEach } = require("node:test");
const ts = require("typescript");

const filename = path.resolve(__dirname, "../src/lib/api/membershipService.ts");
const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  fileName: filename,
});
const service = { exports: {} };
new Function("require", "module", "exports", outputText)(require, service, service.exports);

const originalFetch = global.fetch;
afterEach(() => { global.fetch = originalFetch; });

test("sets the default payment method using the backend PATCH endpoint", async () => {
  const result = { success: true, data: { vaultTokenId: "token/1", isDefault: true } };
  global.fetch = async (url, options) => {
    assert.equal(url, "/api/payment-methods/token%2F1/default");
    assert.equal(options.method, "PATCH");
    assert.equal(options.credentials, "include");
    assert.equal(options.body, undefined);
    return Response.json(result);
  };

  assert.deepEqual(await service.exports.setDefaultPaymentMethod("token/1"), result);
});

test("reports backend errors even when returned with HTTP 200", async () => {
  for (const status of [200, 400]) {
    global.fetch = async () => Response.json(
      { success: false, message: "Cannot modify payment method" },
      { status },
    );
    await assert.rejects(
      service.exports.setDefaultPaymentMethod("token-1"),
      /Cannot modify payment method/,
    );
  }
});

test("uses a fallback message for non-JSON HTTP errors", async () => {
  global.fetch = async () => new Response("Not Found", { status: 404 });
  await assert.rejects(
    service.exports.setDefaultPaymentMethod("token-1"),
    /Failed to set default payment method/,
  );
});