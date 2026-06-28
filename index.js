import XLSX from "xlsx";

// Read file
const workbook = XLSX.readFile("Larkana Cloud.xlsx");

const allSheets = workbook.SheetNames.reduce((result, sheetName) => {
    const sheet = workbook.Sheets[sheetName];
    result[sheetName] = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: true, defval: null });
    return result;
}, {});

console.log(allSheets);



// // Get first sheet name
// const sheetName = workbook.SheetNames[0];

// // Get worksheet
// const worksheet = workbook.Sheets[sheetName];

// // Convert to array of arrays (keeps order exactly)
// const data = XLSX.utils.sheet_to_json(worksheet, {
//   header: 1,   // <-- IMPORTANT (array format)
//   raw: true, 
//   defval: null, // <-- IMPORTANT (preserve empty cells)
// });

// console.log(data);