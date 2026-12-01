import fs from "fs";
import path from "path";
import { QueryTypes, Sequelize } from "sequelize";
import { Logger } from "winston";

// Plain SQL migrations in /migrations, applied in file-name order and recorded in
// schema_migrations so each runs only once. Pending files run in one transaction, so a
// failure leaves the database as it was. An advisory lock stops two instances from
// migrating at the same time.
const MIGRATIONS_DIR = path.resolve(__dirname, "../../migrations");
const LOCK_ID = 727_001;

export async function runMigrations(sequelize: Sequelize, logger?: Logger): Promise<string[]> {
  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const applied: string[] = [];

  await sequelize.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`);

  await sequelize.transaction(async (lockTx) => {
    await sequelize.query("SELECT pg_advisory_xact_lock(:id)", {
      replacements: { id: LOCK_ID },
      transaction: lockTx,
    });

    const rows = await sequelize.query<{ name: string }>("SELECT name FROM schema_migrations", {
      type: QueryTypes.SELECT,
      transaction: lockTx,
    });
    const done = new Set(rows.map((r) => r.name));

    for (const file of files) {
      if (done.has(file)) continue;
      const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), "utf8");
      await sequelize.query(sql, { transaction: lockTx });
      await sequelize.query("INSERT INTO schema_migrations (name) VALUES (:name)", {
        replacements: { name: file },
        transaction: lockTx,
      });
      logger?.info(`Applied migration ${file}`);
      applied.push(file);
    }
  });

  return applied;
}

// `npm run migrate`
if (require.main === module) {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const sequelize = require("./pgConfig").default as Sequelize;
  runMigrations(sequelize)
    .then((files) => {
      console.log(files.length ? `Applied: ${files.join(", ")}` : "Database is up to date");
      return sequelize.close();
    })
    .catch((err) => {
      console.error("Migration failed:", err.message);
      process.exit(1);
    });
}
