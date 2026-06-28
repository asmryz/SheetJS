import fs from "fs";
import XLSX from "xlsx";

function main() {
  const jsonPath = process.argv[2] || "output.json";
  const outputPath = process.argv[3] || "output.xlsx";

  try {
    if (!fs.existsSync(jsonPath)) {
      console.error(`Error: File not found at ${jsonPath}`);
      process.exit(1);
    }

    const rawData = fs.readFileSync(jsonPath, "utf8");
    const data = JSON.parse(rawData);

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      console.error("Error: parsed JSON is not a key-value object of sheets.");
      process.exit(1);
    }

    const workbook = XLSX.utils.book_new();

    for (const [sheetName, sheetData] of Object.entries(data)) {
      if (!Array.isArray(sheetData)) {
        console.warn(`Warning: Sheet "${sheetName}" is not an array. Skipping.`);
        continue;
      }

      let worksheet;
      if (sheetData.length === 0) {
        worksheet = XLSX.utils.aoa_to_sheet([]);
      } else if (Array.isArray(sheetData[0])) {
        // Array of arrays format
        worksheet = XLSX.utils.aoa_to_sheet(sheetData);
      } else {
        // Array of objects format
        worksheet = XLSX.utils.json_to_sheet(sheetData);
      }

      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    }

    XLSX.writeFile(workbook, outputPath);
    console.log(`Successfully generated ${outputPath} from ${jsonPath}`);
  } catch (error) {
    console.error("Error generating XLSX:", error.message);
    process.exit(1);
  }
}

main();
