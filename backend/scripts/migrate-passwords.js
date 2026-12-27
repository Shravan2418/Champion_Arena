require("dotenv").config();

const fs = require("fs");
const path = require("path");
const pool = require("../src/config/database");

const file = path.join(__dirname, "../database/migrations/004_bcrypt_password_hashes.sql");

pool.query(fs.readFileSync(file, "utf8"))
    .then(() => console.log("Password migration applied."))
    .catch((error) => {
        console.error("Password migration failed:", error.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
