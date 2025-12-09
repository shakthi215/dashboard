import fs from "fs";
import path from "path";
import readline from "readline";
import { MongoClient } from "mongodb";
import { parse } from "csv-parse/sync";

const MONGO_URI = "mongodb+srv://aristo200212_db_user:CuGo9mMZV9gfhfxk@cluster0.npbqyck.mongodb.net/?appName=Cluster0";

const CHUNK_SIZE = 100000;
const CSV_FILE = path.resolve("truestate_assignment_dataset.csv");
const METADATA_FILE = path.resolve("scripts/load-progress.json");

async function loadChunk() {
  let startRow = 1;

  if (fs.existsSync(METADATA_FILE)) {
    startRow = JSON.parse(fs.readFileSync(METADATA_FILE)).lastRow + 1;
  }

  console.log(`Starting from row: ${startRow}`);

  const client = new MongoClient(MONGO_URI);
  await client.connect();
  const db = client.db("truestate_retail");
  const collection = db.collection("sales");

  const rl = readline.createInterface({
    input: fs.createReadStream(CSV_FILE),
    crlfDelay: Infinity,
  });

  let currentRow = 0;
  let rows = [];

  for await (const line of rl) {
    currentRow++;

    if (currentRow < startRow) continue;
    if (rows.length >= CHUNK_SIZE) break;

    rows.push(line);
  }

  if (rows.length === 0) {
    console.log("✔ All rows loaded. Completed loading!");
    await client.close();
    return;
  }

  const records = parse(rows.join("\n"), {
    columns: true,
    skip_empty_lines: true,
  });

  console.log(`Parsed ${records.length} records.`);

  const transformed = records.map((row) => ({
    customer: {
      id: row["Customer ID"],
      name: row["Customer Name"],
      phone: row["Phone Number"],
      gender: row["Gender"],
      age: Number(row["Age"]) || 0,
      region: row["Customer Region"],
      type: row["Customer Type"],
    },
    product: {
      id: row["Product ID"],
      name: row["Product Name"],
      brand: row["Brand"],
      category: row["Product Category"],
      tags: row["Tags"] ? row["Tags"].split(",").map((x) => x.trim()) : [],
    },
    sales: {
      quantity: Number(row["Quantity"]) || 0,
      price_per_unit: Number(row["Price per Unit"]) || 0,
      discount_percentage: Number(row["Discount Percentage"]) || 0,
      total_amount: Number(row["Total Amount"]) || 0,
      final_amount: Number(row["Final Amount"]) || 0,
    },
    date: new Date(row["Date"]),
    payment_method: row["Payment Method"],
    order_status: row["Order Status"],
    delivery_type: row["Delivery Type"],
    store_id: row["Store ID"],
    store_location: row["Store Location"],
    salesperson_id: row["Salesperson ID"],
    employee_name: row["Employee Name"],
  }));

  await collection.insertMany(transformed);
  console.log(`Inserted ${transformed.length} rows.`);

  const lastRow = startRow + transformed.length - 1;
  fs.writeFileSync(METADATA_FILE, JSON.stringify({ lastRow }));

  console.log(`Progress saved. Next start row = ${lastRow + 1}`);

  await client.close();
}

loadChunk();
