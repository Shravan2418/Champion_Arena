const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const BCRYPT_ROUNDS = 12;

// Compared against when an email is unknown, so both cases take similar time.
const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(32).toString("hex"), BCRYPT_ROUNDS);

// Accounts created before bcrypt still hold a 32-character MD5 hash.
const isLegacyHash = (storedHash) => /^[a-f0-9]{32}$/i.test(storedHash || "");

const hashPassword = (password) => bcrypt.hash(password, BCRYPT_ROUNDS);

const verifyPassword = async (password, storedHash) => {
    if (!storedHash) {
        await bcrypt.compare(password, DUMMY_HASH);
        return false;
    }

    if (isLegacyHash(storedHash)) {
        const actual = crypto.createHash("md5").update(password, "utf8").digest();
        return crypto.timingSafeEqual(actual, Buffer.from(storedHash, "hex"));
    }

    return bcrypt.compare(password, storedHash);
};

module.exports = { hashPassword, verifyPassword, isLegacyHash };
