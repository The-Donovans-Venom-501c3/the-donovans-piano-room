const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const ts = require("typescript");

const filename = path.resolve(__dirname, "../src/lib/api/membershipService.ts");
const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  fileName: filename,
});
const service = { exports: {} };
new Function("require", "module", "exports", outputText)(require, service, service.exports);

const savedCardWithoutDisplayMetadata = {
  vaultTokenId: "vault-card-1",
  paymentMethodType: "card",
  maskedDetails: null,
};

test("keeps saved card methods even when masked display details are missing", () => {
  assert.deepEqual(
    service.exports.normalizePaymentMethodsResponse({ data: [savedCardWithoutDisplayMetadata] }),
    [savedCardWithoutDisplayMetadata],
  );
});

test("accepts a nested API response envelope", () => {
  const method = { vaultTokenId: "vault-card-2", paymentMethodType: "card" };
  assert.deepEqual(
    service.exports.normalizePaymentMethodsResponse({ data: { data: [method] } }),
    [method],
  );
});

test("ignores malformed items without a vault token or method type", () => {
  assert.deepEqual(
    service.exports.normalizePaymentMethodsResponse({
      data: [
        { vaultTokenId: "valid", paymentMethodType: "card" },
        { paymentMethodType: "card" },
        { vaultTokenId: "missing-type" },
        null,
      ],
    }),
    [{ vaultTokenId: "valid", paymentMethodType: "card" }],
  );
});
