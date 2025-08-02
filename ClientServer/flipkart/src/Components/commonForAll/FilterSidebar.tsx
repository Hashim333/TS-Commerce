import React from 'react';

interface FilterSidebarProps {
  selectedCategory: string;
  setSelectedCategory: (value: string) => void;
  minPrice:number;
  setMinPrice:(value : number)=> void;
  maxPrice:number;
  setMaxPrice:(value:number)=>void;
  // priceLimit: number;
  // setPriceLimit: (value: number) => void;
  categories: { _id: string; name: string }[];
}

const FilterSidebar: React.FC<FilterSidebarProps> = ({
  selectedCategory,
  setSelectedCategory,
  // priceLimit,
  // setPriceLimit,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
  categories,
}) => {
 return (
   <div className="card p-3 mb-4">
  <h5>Filter By</h5>

  {/* Category Filter */}
  <div className="mb-3">
    <label className="form-label">Category</label>
    <select
      className="form-select"
      value={selectedCategory}
      onChange={(e) => setSelectedCategory(e.target.value.toLowerCase().trim())}
    >
      <option value="">All</option>
      {categories.map((cat) => (
        <option key={cat._id} value={cat.name.toLowerCase().trim()}>
          {cat.name}
        </option>
      ))}
    </select>
  </div>

  {/* Price Filter */}
  <div className="mb-3">
    <label className="form-label">Price Range</label>
    <div className="d-flex flex-column">

      <input
        // type="number"
        className="form-control"
        placeholder="Min"
        min="0"
        value={minPrice}
                // style={{width:'85px'}}

        onChange={(e) => {
          const value = e.target.value;
          if (value === '') return;
          setMinPrice(Number(value));
        }}
      />
      <span className="mt-2">to</span>
      <input
        // type="number"
        className="form-control"
        placeholder="Max"
        min="1"
        value={maxPrice}
        // style={{width:'85px'}}
        onChange={(e) => {
          const value = e.target.value;
          if (value === '') return;
          setMaxPrice(Number(value));
        }}
      />
    </div>
  </div>

  {/* Reset Button */}
  <button
    className="btn btn-secondary btn-sm mt-2"
    onClick={() => {
      setSelectedCategory('');
      setMinPrice(0);
      setMaxPrice(300000);
    }}
  >
    Reset Filters
  </button>
</div>

  );
};

export default FilterSidebar;
