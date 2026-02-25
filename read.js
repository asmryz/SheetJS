const fs = require("fs");

function loadJson(jsonPath) {
  const raw = fs.readFileSync(jsonPath, "utf8");
  const data = JSON.parse(raw);

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Main JSON value is not an object");
  }

  return data;
}

function sqlEscape(value) {
  return String(value).replace(/'/g, "''");
}

function toSqlValue(value) {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "NULL";
  return `'${sqlEscape(value)}'`;
}

function buildInsertRows(data) {
  const ignoredKeys = new Set(["Plan", "Recap"]);
  const rows = [];

  for (const [parentKey, parentValue] of Object.entries(data)) {
    if (ignoredKeys.has(parentKey) || !Array.isArray(parentValue)) continue;

    for (const item of parentValue) {
      if (!item || typeof item !== "object") continue;

      const regNo = item["Reg.No"];
      if (regNo === null || regNo === undefined || String(regNo).trim() === "") continue;

      for (const [key, value] of Object.entries(item)) {
        if (!key.startsWith("CLO")) continue;
        if (value === null || value === undefined || value === "") continue;

        rows.push(`(${toSqlValue(parentKey)}, ${toSqlValue(String(regNo))}, ${toSqlValue(key)}, ${toSqlValue(value)})`);
      }
    }
  }

  return rows;
}

function main() {
  const jsonPath = process.argv[2] || "output.json";

  try {
    const data = loadJson(jsonPath);
    const insertRows = buildInsertRows(data);

    if (insertRows.length === 0) {
      console.log("-- No rows found to insert");
      return;
    }

    const sql = `INSERT INTO obe (head, regno, clo, marks)\nVALUES\n${insertRows.join(",\n")};`;
    console.log(sql);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

main();
