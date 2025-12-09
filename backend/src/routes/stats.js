export default function statsRoutes(db) {
  return {
    get: async (req, res) => {
      try {
        const sales = db.collection("sales")

        const [regions, genders, categories, tags, paymentMethods] = await Promise.all([
          sales.distinct("customer.region"),
          sales.distinct("customer.gender"),
          sales.distinct("product.category"),
          sales.distinct("product.tags"),
          sales.distinct("payment_method"),
        ])

        const ageStats = await sales
          .aggregate([{ $group: { _id: null, minAge: { $min: "$customer.age" }, maxAge: { $max: "$customer.age" } } }])
          .toArray()

        res.json({
          regions: regions.sort(),
          genders: genders.sort(),
          categories: categories.sort(),
          tags: tags.sort(),
          paymentMethods: paymentMethods.sort(),
          ageRange: ageStats[0] || { minAge: 0, maxAge: 120 },
        })
      } catch (err) {
        res.status(500).json({ error: err.message })
      }
    },
  }
}
