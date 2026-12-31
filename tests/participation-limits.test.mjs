import assert from "node:assert/strict";
import test from "node:test";
import { fieldLimit, participationForms, validateParticipation } from "../src/data/participation.ts";

for (const [name, limit] of [["name", 160], ["email", 254]]) {
  test(`${name} accepts up to ${limit} characters on every participation form`, () => {
    const suffix = name === "email" ? "@example.com" : "";
    const value = "a".repeat(limit - suffix.length) + suffix;
    for (const [kind, form] of Object.entries(participationForms)) {
      const field = form.fields.find(item => item.name === name);
      if (!field) continue;
      assert.equal(fieldLimit(field), limit, kind);
      assert.equal(validateParticipation(kind, { [name]: value })[name], undefined, kind);
      assert.ok(validateParticipation(kind, { [name]: "a" + value })[name], kind);
    }
  });
}
