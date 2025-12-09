"use client"

import { useState } from "react"
import "./FilterPanel.css"

export default function FilterPanel({ filters, onChange, stats }) {
  const [expandedSection, setExpandedSection] = useState("regions")

  if (!stats) return null

  const toggleMultiSelect = (field, value) => {
    const current = filters[field] || []
    const updated = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
    onChange({ ...filters, [field]: updated })
  }

  const FilterSection = ({ title, field, options, isRange = false }) => {
    const isExpanded = expandedSection === field
    return (
      <div className="filter-section">
        <button className="filter-header" onClick={() => setExpandedSection(isExpanded ? null : field)}>
          <span>{title}</span>
          <span className="toggle-icon">{isExpanded ? "−" : "+"}</span>
        </button>

        {isExpanded && (
          <div className="filter-options">
            {isRange ? (
              <div className="range-inputs">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters[field + "Min"] || ""}
                  onChange={(e) => onChange({ ...filters, [field + "Min"]: Number.parseInt(e.target.value) || 0 })}
                  className="range-input"
                />
                <span>to</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters[field + "Max"] || ""}
                  onChange={(e) => onChange({ ...filters, [field + "Max"]: Number.parseInt(e.target.value) || 120 })}
                  className="range-input"
                />
              </div>
            ) : (
              options.map((opt) => (
                <label key={opt} className="filter-option">
                  <input
                    type="checkbox"
                    checked={filters[field]?.includes(opt) || false}
                    onChange={() => toggleMultiSelect(field, opt)}
                  />
                  <span>{opt}</span>
                </label>
              ))
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="filter-panel">
      <h3>Filters</h3>

      <FilterSection title="Region" field="regions" options={stats.regions || []} />
      <FilterSection title="Gender" field="genders" options={stats.genders || []} />
      <FilterSection title="Age Range" field="age" isRange={true} />
      <FilterSection title="Category" field="categories" options={stats.categories || []} />
      <FilterSection title="Tags" field="tags" options={stats.tags || []} />
      <FilterSection title="Payment Method" field="paymentMethods" options={stats.paymentMethods || []} />

      <div className="filter-section">
        <button
          className="filter-header"
          onClick={() => setExpandedSection(expandedSection === "dateRange" ? null : "dateRange")}
        >
          <span>Date Range</span>
          <span className="toggle-icon">{expandedSection === "dateRange" ? "−" : "+"}</span>
        </button>

        {expandedSection === "dateRange" && (
          <div className="filter-options">
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => onChange({ ...filters, dateFrom: e.target.value })}
              className="date-input"
            />
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => onChange({ ...filters, dateTo: e.target.value })}
              className="date-input"
            />
          </div>
        )}
      </div>

      <button
        onClick={() =>
          onChange({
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
        }
        className="clear-filters-btn"
      >
        Clear All Filters
      </button>
    </div>
  )
}
