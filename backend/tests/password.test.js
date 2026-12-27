const test = require("node:test");
const assert = require("node:assert");
const crypto = require("crypto");
const { hashPassword, verifyPassword, isLegacyHash } = require("../src/utils/password");

test("new hashes use bcrypt and verify", async () => {
    const hash = await hashPassword("Passw0rd!!");
    assert.match(hash, /^\$2[aby]\$12\$/);
    assert.equal(await verifyPassword("Passw0rd!!", hash), true);
    assert.equal(await verifyPassword("wrong", hash), false);
});

test("legacy MD5 hashes still verify", async () => {
    const legacy = crypto.createHash("md5").update("Passw0rd!!").digest("hex");
    assert.equal(isLegacyHash(legacy), true);
    assert.equal(await verifyPassword("Passw0rd!!", legacy), true);
    assert.equal(await verifyPassword("wrong", legacy), false);
});

test("unknown accounts never verify", async () => {
    assert.equal(await verifyPassword("anything", undefined), false);
});
