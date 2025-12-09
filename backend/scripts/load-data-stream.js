import { MongoClient } from "mongodb";
import fs from "fs";
import csv from "csv-parser";
import dotenv from "dotenv";

dotenv.config();

async function loadData() {
  const uri = process.env.MONGODB_URI;
  const mongo = new MongoClient(uri);

  await mongo.connect();
  console.log("✓ Connected to MongoDB");

  const db = mongo.db("truestate_retail");
  const collection = db.collection("sales");

  console.log("Deleting old documents...");
  await collection.deleteMany({});

  let batch = [];
  const batchSize = 5000;
  let total = 0;

  console.log("Starting TRUE streaming import...");

  const stream = fs.createReadStream("./truestate_assignment_dataset.csv")
    .pipe(csv());

  stream.on("data", async (row) => {
    // Convert one row into document
    batch.push({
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
        tags: row["Tags"] ? row["Tags"].split(",").map(t => t.trim()) : [],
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
    });

    if (batch.length >= batchSize) {
      stream.pause();
      await collection.insertMany(batch);
      total += batch.length;
      console.log(`Inserted: ${total}`);
      batch = [];
      stream.resume();
    }
  });

  stream.on("end", async () => {
    if (batch.length > 0) {
      await collection.insertMany(batch);
      total += batch.length;
    }

    console.log(`✓ DONE — Total inserted: ${total}`);

    console.log("Creating indexes...");
    await collection.createIndex({ "customer.name": "text", "customer.phone": "text" });
    await collection.createIndex({ date: -1 });

    console.log("✓ Import complete.");
    await mongo.close();
  });

  stream.on("error", (err) => {
    console.error("Stream error:", err);
  });
}

loadData();
