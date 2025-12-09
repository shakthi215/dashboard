import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import { MongoClient } from "mongodb"
import searchRoutes from "./routes/search.js"
import filterRoutes from "./routes/filter.js"
import statsRoutes from "./routes/stats.js"

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())

// Request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`)
  next()
})

// MongoDB Connection
let db
let mongoClient
const MONGODB_URI = process.env.MONGODB_URI

/**
 * Ensures the correct text index exists
 */
async function ensureTextIndex(db) {
  const sales = db.collection("sales")

  const desiredIndex = {
    "customer.name": "text",
    "customer.phone": "text",
    "product.name": "text",
  }

  // FIX: listIndexes instead of getIndexes
  const indexes = await sales.listIndexes().toArray()
  const textIndex = indexes.find((i) => i.key && i.key._fts === "text")

  // No text index → create it
  if (!textIndex) {
    console.log("No text index found. Creating...")
    await sales.createIndex(desiredIndex)
    console.log("✓ Text search index created")
    return
  }

  // Compare fields
  const existingFields = Object.keys(textIndex.weights || {})
  const desiredFields = Object.keys(desiredIndex)

  const isSame =
    existingFields.length === desiredFields.length &&
    existingFields.every((f) => desiredFields.includes(f))

  if (isSame) {
    console.log("✓ Text index already correct")
    return
  }

  // Incorrect index → drop & recreate
  console.log("⚠ Incorrect text index detected. Fixing...")
  await sales.dropIndex(textIndex.name)
  console.log("Old text index dropped.")

  await sales.createIndex(desiredIndex)
  console.log("✓ Correct text index recreated")
}

/**
 * Connect to MongoDB
 */
async function connectDB() {
  try {
    mongoClient = new MongoClient(MONGODB_URI, {
      tlsAllowInvalidCertificates: true,
      serverSelectionTimeoutMS: 10000,
    })

    await mongoClient.connect()
    db = mongoClient.db("truestate_retail")

    await db.admin().ping()
    console.log("✓ Connected to MongoDB")

    const sales = db.collection("sales")

    // Fix text index
    await ensureTextIndex(db)

    // Other useful indexes
    await Promise.all([
      sales.createIndex({ date: -1 }).catch(() => {}),
      sales.createIndex({ "customer.region": 1 }).catch(() => {}),
      sales.createIndex({ "customer.gender": 1 }).catch(() => {}),
      sales.createIndex({ "product.category": 1 }).catch(() => {}),
      sales.createIndex({ payment_method: 1 }).catch(() => {}),
      sales.createIndex({ "product.tags": 1 }).catch(() => {}),
    ])

    console.log("✓ All indexes verified")

    return true
  } catch (err) {
    console.error("✗ DB Connection Error:", err.message)
    process.exit(1)
  }
}

// Routes
app.use("/api/search", (req, res) => {
  const router = searchRoutes(db)
  router.get(req, res)
})

app.use("/api/filter", (req, res) => {
  const router = filterRoutes(db)
  router.get(req, res)
})

app.use("/api/stats", (req, res) => {
  const router = statsRoutes(db)
  router.get(req, res)
})

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "API is running",
    timestamp: new Date().toISOString(),
    database: db ? "connected" : "disconnected",
  })
})

// 404
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" })
})

// Error handler
app.use((err, req, res, next) => {
  console.error("Server error:", err)
  res.status(500).json({ error: "Internal server error", message: err.message })
})

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\nShutting down gracefully...")
  if (mongoClient) {
    await mongoClient.close()
    console.log("MongoDB connection closed")
  }
  process.exit(0)
})

// Start Server
async function start() {
  await connectDB()

  app.listen(PORT, () => {
    console.log(`✓ Server running on port ${PORT}`)
    console.log(`✓ API Health: http://localhost:${PORT}/api/health`)
  })
}

start()

export default app
