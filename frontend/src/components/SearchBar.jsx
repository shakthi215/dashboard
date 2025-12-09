"use client";
import { useState, useEffect } from "react";
import "./SearchBar.css";

export default function SearchBar({ value, onChange }) {
  const [inputValue, setInputValue] = useState(value);

  // Debounce search — waits 400ms after user stops typing
  useEffect(() => {
    const delay = setTimeout(() => {
      onChange(inputValue);
    }, 400);

    return () => clearTimeout(delay);
  }, [inputValue]);

  return (
    <div className="search-bar">
      <span className="search-icon">🔍</span>

      <input
        type="text"
        placeholder="Search name or phone…"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        className="search-input"
      />
    </div>
  );
}
