import { MongoClient } from "mongodb"
import fs from "fs"
import { parse } from "csv-parse"
import dotenv from "dotenv"

dotenv.config()

async function loadData() {
  const mongo = new MongoClient(process.env.MONGODB_URI || "mongodb://localhost:27017")

  try {
    await mongo.connect()
    console.log("Connected to MongoDB")

    const db = mongo.db("truestate_retail")
    const collection = db.collection("sales")

    const count = await collection.countDocuments()
    if (count > 0) {
      console.log(`Data already exists: ${count} documents`)
      return
    }

    console.log("Starting CSV streaming...")

    const parser = fs
      .createReadStream("./truestate_assignment_dataset.csv")
      .pipe(
        parse({
          columns: true,
          skip_empty_lines: true,
        })
      )

    let batch = []
    const batchSize = 5000
    let totalInserted = 0

    for await (const row of parser) {
      const doc = {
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
          tags: row["Tags"] ? row["Tags"].split(",").map((t) => t.trim()) : [],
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
      }

      batch.push(doc)

      if (batch.length >= batchSize) {
        await collection.insertMany(batch)
        totalInserted += batch.length
        console.log(`Inserted ${totalInserted} records`)
        batch = []
      }
    }

    // Insert leftover rows
    if (batch.length > 0) {
      await collection.insertMany(batch)
      totalInserted += batch.length
      console.log(`Inserted final batch: Total ${totalInserted}`)
    }

    console.log("Creating indexes...")
    await collection.createIndex({ "customer.name": "text", "customer.phone": "text" })
    await collection.createIndex({ date: -1 })
    await collection.createIndex({ "customer.region": 1 })
    await collection.createIndex({ "customer.gender": 1 })
    await collection.createIndex({ "product.category": 1 })
    await collection.createIndex({ payment_method: 1 })

    console.log("Data loaded successfully!")
  } catch (err) {
    console.error("Error:", err)
  } finally {
    await mongo.close()
  }
}

loadData()
