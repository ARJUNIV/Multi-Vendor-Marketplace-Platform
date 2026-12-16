import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import React, { useState } from "react";
import "./Product.css";

import AddProduct from "./AddProduct";
import {initialProducts} from "../AdminData/AdminData"

const Product = () => {

  const [showProduct, setShowProduct] = useState(false)

  const handledProduct=(newProduct)=>{
    setProducts((prevProducts)=>[newProduct,...prevProducts])
    setShowProduct(false)
  }

  
  // Store all products
  const [products, setProducts] = useState(() => {
  const savedProducts = JSON.parse(
    localStorage.getItem("markethub-products") || "[]"
  );

  return [...savedProducts].reverse().concat(initialProducts);
});

  // Search state
  const [searchProduct, setSearchProduct] = useState("");

  // Category filter state
  const [productFilter, setProductFilter] = useState("All Products");

  // Status filter state
  const [productStatus, setProductStatus] = useState("All Status");

  // Current page state
  const [currentPage, setCurrentPage] = useState(1);

  // Number of products per page
  const productPerPage = 5;

  // Search and filter products
  const filteredProduct = products.filter((product) => {
    const matchProductSearch =
      product.product.toLowerCase().includes(searchProduct.toLowerCase()) ||
      product.productNumber
        .toLowerCase()
        .includes(searchProduct.toLowerCase());

    const matchProduct =
      productFilter === "All Products" ||
      product.category === productFilter;

    const matchStatus =
      productStatus === "All Status" ||
      product.status === productStatus;

    return matchProductSearch && matchProduct && matchStatus;
  });

  // Calculate pagination
  const productPages = Math.ceil(
    filteredProduct.length / productPerPage
  );

  const safePage = Math.min(currentPage, productPages || 1);

  const startIndex = (safePage - 1) * productPerPage;

  const paginatedProducts = filteredProduct.slice(
    startIndex,
    startIndex + productPerPage
  );

const deleteProduct = (id) => {
  // Remove the selected product
  const updatedProducts = products.filter(
    (product) => product.productNumber !== id
  );

  // Update the products state
  setProducts(updatedProducts);

  
  const addedProducts = updatedProducts.filter(
    (product) =>
      !initialProducts.some(
        (initialProduct) =>
          initialProduct.productNumber === product.productNumber
      )
  );

  // Save the updated added products
  localStorage.setItem(
    "markethub-products",
    JSON.stringify(addedProducts)
  );
};

  return (
    <div className="product-page">

      {/* Page Header */}
      <div className="mh-product-header">
        <div>
          <h2>Products</h2>
          <p>Manage all products listed on MarketHub</p>
        </div>

        <div className="mh-product-header-actions">
          <button
          type="button" 
          className="mh-btn-add-user"
          onClick={()=>setShowProduct(true)}>
            <Plus size={17} />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mh-product-filters">

        <div className="mh-product-search">
          <Search size={17} color="#94a3b8" />

          <input
            type="text"
            placeholder="Search products..."
            value={searchProduct}
            onChange={(e) => {
              setSearchProduct(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        {/* Category Filter */}
        <select
          value={productFilter}
          onChange={(e) => {
            setProductFilter(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="All Products">All Categories</option>
          <option value="Electronics">Electronics</option>
          <option value="Footwear">Footwear</option>
          <option value="Bags">Bags</option>
          <option value="Sports">Sports</option>
        </select>

        {/* Status Filter */}
        <select
          value={productStatus}
          onChange={(e) => {
            setProductStatus(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="All Status">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>

      </div>

      {/* Product Table */}
      <div className="mh-products-card">

        <div className="mh-producttable-responsive">

          <table className="mh-products-table">

            <thead>
              <tr>
                <th>Product Number</th>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {paginatedProducts.length > 0 ? (

                paginatedProducts.map((product, index) => (

                  <tr key={product.productNumber}>

                    <td>{product.productNumber}</td>

                    <td className="mh-product-cell">
                      
                      {product.product}
                    </td>

                    <td className="mh-category-cell">
                      {product.category}
                    </td>

                    <td className="mh-price-cell">
                      ₹{product.price.toLocaleString("en-IN")}
                    </td>

                    <td className="mh-stock-cell">
                      {product.stock}
                    </td>

                    <td>
                      <span
                        className={`mh-productstatus-badge ${product.status
                          .toLowerCase()
                          .replaceAll(" ", "-")}`}
                      >
                        {product.status}
                      </span>
                    </td>

                    <td>
                      <div className="mh-product-actions">

                        <button
                          title="Edit Product"
                          onClick={() =>
                            alert(`Editing ${product.product}`)
                          }
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete Product"
                          onClick={() =>
                            deleteProduct(product.productNumber)
                          }
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="7" className="mh-empty-users">
                    No products found matching your filters.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

        {/* Pagination */}
        <div className="mh-pagination">

          <span>
            Showing {filteredProduct.length === 0 ? 0 : startIndex + 1}–
            {Math.min(startIndex + productPerPage, filteredProduct.length)}
            {" "}of {filteredProduct.length} products
          </span>

          <div className="mh-pagination-buttons">

            <button
              className="mh-page-arrow"
              disabled={safePage === 1}
              onClick={() => setCurrentPage(safePage - 1)}
            >
              <ChevronLeft size={16} />
            </button>

            {Array.from(
              { length: productPages },
              (_, index) => index + 1
            ).map((page) => (
              <button
                key={page}
                className={`mh-page-num ${
                  safePage === page ? "active" : ""
                }`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}

            <button
              className="mh-page-arrow"
              disabled={safePage === productPages || productPages === 0}
              onClick={() => setCurrentPage(safePage + 1)}
            >
              <ChevronRight size={16} />
            </button>

          </div>

        </div>

      </div>
      {showProduct&&(
        <div className="mh-modal-overlay"
        onClick={(e)=>{
          if(e.target===e.currentTarget){
            setShowProduct(false)
          }
        }}>
          <div className="mh-modal-content">
            <AddProduct
            onProductAdded={handledProduct}
            onClose={()=>setShowProduct(false)}/>

          </div>

        </div>
      )}

    </div>
  );
};

export default Product;