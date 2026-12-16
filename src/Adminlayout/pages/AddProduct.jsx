import { ArrowLeft } from "lucide-react";
import React, { useState } from "react";

import "./AddProduct.css";

const AddProduct = ({onProductAdded, onClose}) => {

  const [product, setProduct] = useState({
    product: "",
    category: "",
    price: "",
    stock: "",
    status: "Active",
  });

  const handleProductChange = (e) => {
    const { name, value } = e.target;

    setProduct({
      ...product,
      [name]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const existingProduct =
      JSON.parse(localStorage.getItem("markethub-products")) || [];

    const newProduct = {
      ...product,

      productNumber: `PRD-${Date.now()}`,
      price: Number(product.price),
      stock: Number(product.stock),
    };

    const updatedProduct = [...existingProduct, newProduct];

    localStorage.setItem("markethub-products", JSON.stringify(updatedProduct));
    console.log(updatedProduct);

    alert("product added successfully");

    onProductAdded(newProduct)
  };

  return (
    <div className="mh-add-product-page">
      <div className="mh-add-product-header">
        <div>
          <h1>Add New Product</h1>
          <p>Add a new product to your marketplace</p>
        </div>
        <div>
          <button
          type="button"
           className="mh-back-button" 
           onClick={onClose}>
            <span>
              <ArrowLeft size={20} />
            </span>
            Back to Products
          </button>
        </div>
      </div>
      <form className="mh-add-product-form" onSubmit={handleSubmit}>
        <div className="mh-add-product-card">
        <div className="mh-add-product-form-grid">
          <div className="mh-add-product-form-group">
            <label>Product Name</label>
            <input
              type="text"
              name="product"
              placeholder="Enter product name"
              value={product.product}
              onChange={handleProductChange}
              required
            />
          </div>
          <div className="mh-add-product-form-group">
            <label>Category</label>
            <select
              name="category"
              value={product.category}
              onChange={handleProductChange}
              required
            >
              <option value="">Select Category</option>
              <option value="Electronics">Electronics</option>
              <option value="Footwear">Footwear</option>
              <option value="Bags">Bags</option>
              <option value="Sports">Sports</option>
            </select>
          </div>
          <div className="mh-add-product-form-group">
            <label>Stock</label>
            <input
              type="number"
              name="stock"
              placeholder="Enter Stock Quantity"
              value={product.stock}
              onChange={handleProductChange}
              min="0"
              required
            />
          </div>
          <div className="mh-add-product-form-group">
            <label>Product Status</label>
            <select
              name="status"
              value={product.status}
              onChange={handleProductChange}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
          <div className="mh-add-product-form-group">
            <label>Price</label>
            <input 
            type="number"
            name="price"
            placeholder="Add Price for the product" 
            value={product.price}
            onChange={handleProductChange}
            min="1"
            required
            />
          </div>
        </div>
        </div>
        <div className="mh-add-product-actions">
            <button className="mh-cancel-product"
            type="button"
            onClick={onClose}>
                Cancel
            </button>
            <button 
            type="submit"
            className="mh-save-product">
                Save Product
            </button>
        </div>
      </form>

    </div>
  );
};

export default AddProduct;
