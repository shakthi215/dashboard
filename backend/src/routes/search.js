export default function searchRoutes(db) {
  const sales = db.collection("sales");

  return {
    get: async (req, res) => {
      try {
        const q = req.query.q?.trim() || "";
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        console.log("🔍 Search Query:", q);

        // If empty → return nothing (frontend should load /filter)
        if (!q) {
          return res.json({ data: [], total: 0 });
        }

        // === 🔥 SMART SEARCH LOGIC ===
        // Supports:
        // - Full name (Neha Singh)
        // - First name (Neha)
        // - Partial phone (927)
        // - Full phone (9270176718)
        // - Product name search
        //
        // Uses regex + case-insensitive matching + indexed fields

        const searchRegex = new RegExp(q, "i");

        const query = {
          $or: [
            { "customer.name": searchRegex },
            { "customer.phone": searchRegex },
            { "product.name": searchRegex }
          ]
        };

        // Fetch results
        const results = await sales
          .find(query)
          .sort({ date: -1 })
          .skip(skip)
          .limit(limit)
          .toArray();

        const total = await sales.countDocuments(query);

        return res.json({
          data: results,
          total,
          page,
          totalPages: Math.ceil(total / limit),
        });

      } catch (error) {
        console.error("❌ Search Error:", error);
        res.status(500).json({ error: "Search failed", message: error.message });
      }
    }
  };
}
