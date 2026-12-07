import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

const CATEGORIES = ['Electronics', 'Apparel', 'Home & Kitchen', 'Books', 'Sports'];

// Generate 15,000 mock e-commerce products with benchmark telemetry
function generate15kDataset() {
  const t0 = performance.now();
  const data = new Array(15000);
  
  for (let i = 0; i < 15000; i++) {
    const id = i + 1;
    const category = CATEGORIES[i % CATEGORIES.length];
    data[i] = {
      id,
      name: `Product Item #${id}`,
      category,
      price: Number((Math.random() * 500 + 10).toFixed(2)),
      searchKey: `product item #${id} ${category.toLowerCase()}`
    };
  }
  const t1 = performance.now();
  return { products: data, genTime: (t1 - t0).toFixed(2) };
}

export default function App() {
  const [{ products, genTime }] = useState(generate15kDataset);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filterTime, setFilterTime] = useState('0.00');

  // Filter 15,000 records efficiently with performance timing
  const filteredProducts = useMemo(() => {
    const start = performance.now();
    const query = searchQuery.trim().toLowerCase();

    const result = products.filter(p => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (query && !p.searchKey.includes(query)) return false;
      return true;
    });

    const end = performance.now();
    setFilterTime((end - start).toFixed(2));
    return result;
  }, [products, searchQuery, selectedCategory]);

  // Virtualization setup to render 15k items smoothly without DOM lag
  const parentRef = useRef(null);
  const rowVirtualizer = useVirtualizer({
    count: filteredProducts.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 60,
    overscan: 15,
  });

  return (
    <div className="app-container">
      <header className="header">
        <h1>E-Commerce Product Catalogue (15,000 Records)</h1>
        <div className="metrics-banner">
          <span>Dataset Generation: <strong>{genTime} ms</strong></span>
          <span>Filter Time: <strong>{filterTime} ms</strong></span>
          <span>Matched Results: <strong>{filteredProducts.length.toLocaleString()}</strong></span>
        </div>
      </header>

      <div className="controls">
        <input
          type="search"
          placeholder="Search 15,000 products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select 
          value={selectedCategory} 
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>
      </div>

      <div ref={parentRef} className="virtual-scroll-container">
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: '100%',
            position: 'relative',
          }}
        >
          {rowVirtualizer.getVirtualItems().map(virtualRow => {
            const product = filteredProducts[virtualRow.index];
            return (
              <div
                key={product.id}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
                className="product-row"
              >
                <div className="product-info">
                  <span className="product-id">#{product.id}</span>
                  <span className="product-name">{product.name}</span>
                  <span className="product-cat">{product.category}</span>
                </div>
                <div className="product-price">${product.price.toFixed(2)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
