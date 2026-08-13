import bcrypt from "bcryptjs";
import pool from "./config/db.js";
import dotenv from "dotenv";

dotenv.config();

// Bases must exist before any user can reference one via base_id.
const bases = [
  { name: "Fort Alpha", location: "Northern Command" },
  { name: "Fort Bravo", location: "Eastern Command" },
];

const equipmentTypes = [
  { name: "M4 Carbine", category: "WEAPON" },
  { name: "Humvee", category: "VEHICLE" },
  { name: "5.56mm Ammo (case)", category: "AMMUNITION" },
  { name: "MRAP", category: "VEHICLE" },
  { name: "Night Vision Goggles", category: "WEAPON" },
];

const users = [
  { username: "admin", password: "Admin@123", role: "ADMIN", baseId: null },
  { username: "commander", password: "Commander@123", role: "BASE_COMMANDER", baseId: 1 },
  { username: "logistics", password: "Logistics@123", role: "LOGISTICS_OFFICER", baseId: 1 },
];

const seed = async () => {
  try {
    // --- Bases ---
    for (const base of bases) {
      await pool.query(
        `
        INSERT INTO bases (name, location)
        VALUES ($1, $2)
        ON CONFLICT (name) DO NOTHING
        `,
        [base.name, base.location],
      );
    }
    console.log(`Seeded ${bases.length} bases.`);

    // --- Equipment types ---
    for (const eq of equipmentTypes) {
      await pool.query(
        `
        INSERT INTO equipment_types (name, category)
        VALUES ($1, $2)
        ON CONFLICT (name) DO NOTHING
        `,
        [eq.name, eq.category],
      );
    }
    console.log(`Seeded ${equipmentTypes.length} equipment types.`);

    // --- Users ---
    for (const user of users) {
      const passwordHash = await bcrypt.hash(user.password, 12);

      await pool.query(
        `
        INSERT INTO users (username, password_hash, role, base_id)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (username)
        DO UPDATE SET
          password_hash = EXCLUDED.password_hash,
          role = EXCLUDED.role,
          base_id = EXCLUDED.base_id
        `,
        [user.username, passwordHash, user.role, user.baseId],
      );

      console.log(`User created: ${user.username} / ${user.password} (${user.role})`);
    }

    console.log("\nAll demo data seeded successfully.");
  } catch (error) {
    console.error("Seed failed:", error);
  } finally {
    await pool.end();
  }
};

seed();
