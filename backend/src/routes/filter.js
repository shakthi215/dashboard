// filter.js

export default function filterRoutes(db) {
  return {
    get: async (req, res) => {
      try {
        const {
          regions = "",
          genders = "",
          ageMin = 0,
          ageMax = 120,
          categories = "",
          tags = "",
          paymentMethods = "",
          dateFrom = "",
          dateTo = "",
          sort = "date",
          page = 1,
          limit = 10,
          search = "",
        } = req.query

        const pageNum = Math.max(1, Number(page) || 1)
        const limitNum = Math.min(100, Math.max(1, Number(limit) || 10))
        const skip = (pageNum - 1) * limitNum

        const query = buildFilterQuery({
          regions: regions.split(",").filter(Boolean),
          genders: genders.split(",").filter(Boolean),
          ageMin: Number(ageMin) || 0,
          ageMax: Number(ageMax) || 120,
          categories: categories.split(",").filter(Boolean),
          tags: tags.split(",").filter(Boolean),
          paymentMethods: paymentMethods.split(",").filter(Boolean),
          dateFrom,
          dateTo,
          search: search.trim(),
        })

        const sales = db.collection("sales")
        const sortObj = getSortObject(sort)

        const [data, total] = await Promise.all([
          sales.find(query).sort(sortObj).skip(skip).limit(limitNum).toArray(),
          sales.countDocuments(query),
        ])

        res.json({
          data,
          total,
          page: pageNum,
          pages: Math.ceil(total / limitNum),
          limit: limitNum,
          timestamp: new Date().toISOString(),
        })
      } catch (err) {
        console.error("Filter error:", err)
        res.status(500).json({ error: "Failed to fetch filtered data", details: err.message })
      }
    },
  }
}

function buildFilterQuery(filters) {
  const query = {}

  if (filters.regions.length > 0) {
    query["customer.region"] = { $in: filters.regions }
  }

  if (filters.genders.length > 0) {
    query["customer.gender"] = { $in: filters.genders }
  }

  query["customer.age"] = {
    $gte: filters.ageMin,
    $lte: filters.ageMax,
  }

  if (filters.categories.length > 0) {
    query["product.category"] = { $in: filters.categories }
  }

  if (filters.tags.length > 0) {
    query["product.tags"] = { $in: filters.tags }
  }

  if (filters.paymentMethods.length > 0) {
    query["payment_method"] = { $in: filters.paymentMethods }
  }

  if (filters.dateFrom || filters.dateTo) {
    query["date"] = {}
    if (filters.dateFrom) {
      query["date"].$gte = new Date(filters.dateFrom)
    }
    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo)
      toDate.setHours(23, 59, 59, 999)
      query["date"].$lte = toDate
    }
  }

  // ⭐ FULL FIX: partial search using regex
  if (filters.search) {
    const s = filters.search
    query.$or = [
      { "customer.name": { $regex: s, $options: "i" } },
      { "customer.phone": { $regex: s, $options: "i" } },
      { "product.name": { $regex: s, $options: "i" } },
    ]
  }

  return query
}

function getSortObject(sort) {
  switch (sort) {
    case "date_newest":
      return { date: -1 }
    case "date_oldest":
      return { date: 1 }
    case "quantity_high":
      return { "sales.quantity": -1 }
    case "quantity_low":
      return { "sales.quantity": 1 }
    case "name_az":
      return { "customer.name": 1 }
    case "name_za":
      return { "customer.name": -1 }
    default:
      return { date: -1 }
  }
}
