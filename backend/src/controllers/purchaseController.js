import pool from "../config/db.js";

// Records a purchase AND adds the stock to the assets table, inside one
// transaction. Previously this only wrote a purchases row (and was missing
// the NOT NULL created_by column, so every call failed) without ever
// updating on-hand inventory.
export const createPurchase = async (req, res) => {
  const client = await pool.connect();

  try {
    const { baseId, equipmentTypeId, quantity, purchaseDate } = req.body || {};

    if (!baseId || !equipmentTypeId || !quantity) {
      return res.status(400).json({
        success: false,
        message: "Base, equipment type and quantity are required",
      });
    }

    if (Number(quantity) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be greater than 0",
      });
    }

    await client.query("BEGIN");

    const purchaseResult = await client.query(
      `
      INSERT INTO purchases (
        base_id,
        equipment_type_id,
        quantity,
        purchase_date,
        created_by
      )
      VALUES ($1, $2, $3, COALESCE($4::timestamp, CURRENT_TIMESTAMP), $5)
      RETURNING *
      `,
      [baseId, equipmentTypeId, Number(quantity), purchaseDate || null, req.user.id],
    );

    // Add the purchased stock to on-hand inventory.
    await client.query(
      `
      INSERT INTO assets (base_id, equipment_type_id, quantity)
      VALUES ($1, $2, $3)
      ON CONFLICT (base_id, equipment_type_id)
      DO UPDATE SET
        quantity = assets.quantity + EXCLUDED.quantity,
        updated_at = CURRENT_TIMESTAMP
      `,
      [baseId, equipmentTypeId, Number(quantity)],
    );

    await client.query(
      `
      INSERT INTO audit_logs (user_id, action, details)
      VALUES ($1, 'PURCHASE', $2)
      `,
      [
        req.user.id,
        `Purchased ${quantity} items of equipment type ${equipmentTypeId} for base ${baseId}`,
      ],
    );

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Purchase recorded successfully",
      data: purchaseResult.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Create purchase error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create purchase",
      error: error.message,
    });
  } finally {
    client.release();
  }
};

export const getPurchases = async (req, res) => {
  try {
    const { baseId, equipmentTypeId } = req.query;

    const result = await pool.query(
      `
      SELECT
        p.id,
        p.base_id,
        b.name AS base_name,
        p.equipment_type_id,
        e.name AS equipment_name,
        e.category,
        p.quantity,
        p.purchase_date,
        p.created_by,
        u.username AS created_by_username,
        p.created_at
      FROM purchases p
      JOIN bases b
        ON b.id = p.base_id
      JOIN equipment_types e
        ON e.id = p.equipment_type_id
      LEFT JOIN users u
        ON u.id = p.created_by
      WHERE
        ($1::int IS NULL OR p.base_id = $1)
        AND
        ($2::int IS NULL OR p.equipment_type_id = $2)
      ORDER BY p.created_at DESC
      `,
      [baseId || null, equipmentTypeId || null],
    );

    return res.status(200).json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error("Get purchases error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch purchases",
      error: error.message,
    });
  }
};
