const fs = require("fs");
const XLSX = require("xlsx");

function normalizeRow(row) {
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => {
      const trimmedKey = key.trim();
      if (trimmedKey === "Reg.No") {
        return [trimmedKey, value == null ? "" : String(value)];
      }
      return [trimmedKey, value];
    })
  );
}

function readAllSheets(filePath) {
  const workbook = XLSX.readFile(filePath);

  return workbook.SheetNames.reduce((result, sheetName) => {
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: null });
    result[sheetName] = rows.map(normalizeRow);
    return result;
  }, {});
}

function main() {
  const filePath = process.argv[2];
  const outputPath = "output.json";

  if (!filePath) {
    console.error("Usage: node read-all-sheets.js <excel-file-path>");
    process.exit(1);
  }

  try {
    const allSheets = readAllSheets(filePath);
    fs.writeFileSync(outputPath, JSON.stringify(allSheets, null, 2), "utf8");
    console.log(`JSON written to ${outputPath}`);
  } catch (error) {
    console.error("Error reading workbook:", error.message);
    process.exit(1);
  }
}

main();
