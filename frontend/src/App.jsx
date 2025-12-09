"use client"

import { useState, useEffect } from "react"
import SearchBar from "./components/SearchBar"
import FilterPanel from "./components/FilterPanel"
import SortDropdown from "./components/SortDropdown"
import TransactionTable from "./components/TransactionTable"
import Pagination from "./components/Pagination"
import "./App.css"

// FIXED: remove /api
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000"

export default function App() {
  const [data, setData] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState("date_newest")
  const [filters, setFilters] = useState({
    regions: [],
    genders: [],
    ageMin: 0,
    ageMax: 120,
    categories: [],
    tags: [],
    paymentMethods: [],
    dateFrom: "",
    dateTo: "",
  })
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchStats()
  }, [])

  useEffect(() => {
    fetchData()
  }, [search, filters, sort, page])

  // ======================
  // GET STATS
  // ======================
  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/stats`)
      const json = await res.json()
      setStats(json)
    } catch (err) {
      console.error("Stats error:", err)
    }
  }

  // ======================
  // GET FILTERED DATA
  // ======================
  const fetchData = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        search,
        sort,
        page,
        limit,
        regions: filters.regions.join(","),
        genders: filters.genders.join(","),
        ageMin: filters.ageMin,
        ageMax: filters.ageMax,
        categories: filters.categories.join(","),
        tags: filters.tags.join(","),
        paymentMethods: filters.paymentMethods.join(","),
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
      })

      const res = await fetch(`${API_BASE}/api/filter?${params}`)
      const json = await res.json()

      // protect against undefined json.data
      setData(json.data || [])
      setTotal(json.total || 0)
    } catch (err) {
      console.error("Fetch error:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters)
    setPage(1)
  }

  const pages = Math.ceil(total / limit)

  return (
    <div className="app">
      <header className="app-header">
        <h1>Retail Sales Management</h1>
      </header>

      <main className="app-main">
        <div className="search-sort-section">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val)
              setPage(1)
            }}
          />
          <SortDropdown value={sort} onChange={setSort} />
        </div>

        <div className="content-section">
          {stats && (
            <FilterPanel
              filters={filters}
              onChange={handleFilterChange}
              stats={stats}
            />
          )}

          <div className="table-section">
            {loading ? (
              <div className="loading">Loading...</div>
            ) : data.length === 0 ? (
              <div className="no-results">No results found</div>
            ) : (
              <>
                <TransactionTable data={data} />
                {pages > 1 && (
                  <Pagination
                    page={page}
                    pages={pages}
                    onPageChange={setPage}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
