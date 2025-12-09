"use client"

const SORT_OPTIONS = [
  { value: "date_newest", label: "Date (Newest First)" },
  { value: "date_oldest", label: "Date (Oldest First)" },
  { value: "quantity_high", label: "Quantity (High to Low)" },
  { value: "quantity_low", label: "Quantity (Low to High)" },
  { value: "name_az", label: "Name (A to Z)" },
  { value: "name_za", label: "Name (Z to A)" },
]

export default function SortDropdown({ value, onChange }) {
  return (
    <div className="sort-dropdown">
      <label htmlFor="sort">Sort by:</label>
      <select id="sort" value={value} onChange={(e) => onChange(e.target.value)} className="sort-select">
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}
