import React, { useMemo, useState } from "react";
import data from "./tv_data.json";
import "./App.css";

export default function App() {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("rank");
  const [brand, setBrand] = useState("All");
  const [size, setSize] = useState("All");
  const [discount, setDiscount] = useState("All");
  const [page, setPage] = useState(1);

  const perPage = 8;

  // Remove accessories like wall mount stand
  const cleanData = data.filter(
    (item) =>
      item.name.toLowerCase().includes("tv") &&
      !item.name.toLowerCase().includes("stand")
  );

  const brands = ["All", ...new Set(cleanData.map((i) => i.brand))];

  const sizes = [
    "All",
    ...new Set(
      cleanData
        .map((i) => i.screen_size)
        .filter(Boolean)
        .sort((a, b) => a - b)
    ),
  ];

  const filtered = useMemo(() => {
    let items = cleanData.filter(
      (item) =>
        item.name.toLowerCase().includes(search.toLowerCase()) &&
        (brand === "All" || item.brand === brand) &&
        (size === "All" || item.screen_size === Number(size)) &&
        (discount === "All" || item.discount >= Number(discount))
    );

    if (sortBy === "price") items.sort((a, b) => a.price - b.price);
    if (sortBy === "rating") items.sort((a, b) => b.rating - a.rating);
    if (sortBy === "rank") items.sort((a, b) => a.rank - b.rank);

    return items;
  }, [search, sortBy, brand, size, discount, cleanData]);

  const totalPages = Math.ceil(filtered.length / perPage);
  const shown = filtered.slice((page - 1) * perPage, page * perPage);

  const getImage = (img) => {
    if (!img || img.includes("lazyLoading.gif")) {
      return "https://via.placeholder.com/300x220?text=TV+Image";
    }
    return img;
  };

  return (
    <div className="container">
      <h1>Croma LED TVs</h1>

      <div className="toolbar">
        {/* Search */}
        <input
          placeholder="Search TV by brand or name"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        {/* Brand Filter */}
        <select
          value={brand}
          onChange={(e) => {
            setBrand(e.target.value);
            setPage(1);
          }}
        >
          {brands.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>

        {/* Screen Size Filter */}
        <select
          value={size}
          onChange={(e) => {
            setSize(e.target.value);
            setPage(1);
          }}
        >
          <option value="All">All Sizes</option>
          {sizes.map(
            (s) =>
              s !== "All" && (
                <option key={s} value={s}>
                  {s} inch
                </option>
              )
          )}
        </select>

        {/* Discount Filter */}
        <select
          value={discount}
          onChange={(e) => {
            setDiscount(e.target.value);
            setPage(1);
          }}
        >
          <option value="All">All Discounts</option>
          <option value="10">10%+ Off</option>
          <option value="20">20%+ Off</option>
          <option value="30">30%+ Off</option>
          <option value="40">40%+ Off</option>
        </select>

        {/* Sort */}
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="rank">Catalog Ranking</option>
          <option value="price">Lowest Price</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* Cards */}
      <div className="grid">
        {shown.map((tv) => (
          <div className="card" key={tv.rank}>
            <img
              src={getImage(tv.image)}
              alt={tv.name}
              className="tv-image"
            />

            <h3>{tv.name}</h3>

            <p><b>Brand:</b> {tv.brand}</p>
            <p><b>Price:</b> ₹{tv.price.toLocaleString()}</p>
            <p><b>Rating:</b> {tv.rating || "N/A"} ⭐</p>
            <p><b>Size:</b> {tv.screen_size} inch</p>
            <p><b>Discount:</b> {tv.discount}% Off</p>
            <p><b>Rank:</b> #{tv.rank}</p>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          Prev
        </button>

        <span>
          Page {page} / {totalPages || 1}
        </span>

        <button
          disabled={page === totalPages || totalPages === 0}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}