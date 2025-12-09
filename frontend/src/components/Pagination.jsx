"use client"
import "./Pagination.css"

export default function Pagination({ page, pages, onPageChange }) {
  return (
    <div className="pagination">
      <button disabled={page === 1} onClick={() => onPageChange(page - 1)} className="pagination-btn">
        ← Previous
      </button>

      <div className="page-info">
        Page {page} of {pages}
      </div>

      <button disabled={page === pages} onClick={() => onPageChange(page + 1)} className="pagination-btn">
        Next →
      </button>
    </div>
  )
}
