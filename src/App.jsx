import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectRoute from "./customerlayout/ProtectRoute";
import ScrollToSection from "./ScrollToSection";

const Homepage = lazy(() => import("./customerlayout/Homepage"));
const CustomerLayout = lazy(() => import("./customerlayout/CustomerLayout"));

const Register = lazy(() => import("./customerlayout/pages/Register"));
const Login = lazy(() => import("./customerlayout/pages/Login"));
const CustomerProfile = lazy(() => import("./customerlayout/pages/CustomerProfile"));
const OrdersPage = lazy(() => import("./customerlayout/pages/OrdersPage"));
const ForgotPassword = lazy(() => import("./customerlayout/pages/ForgotPassword"));

const ProductsPage = lazy(() => import("./customerlayout/pages/ProductsPage"));
const Productdetails = lazy(() => import("./customerlayout/pages/Productdetails"));
const CartPage = lazy(() => import("./customerlayout/components/CartPage"));
const CheckoutPage = lazy(() => import("./customerlayout/pages/CheckoutPage"));
const WishlistPage = lazy(() => import("./customerlayout/pages/WishlistPage"));
const Sellerspage = lazy(() => import("./customerlayout/pages/SellersPage"));
const VendorsStore = lazy(() => import("./customerlayout/pages/VendorsStore"));

const AdminLayout = lazy(() => import("./Adminlayout/AdminLayout"));
const AdminDashboard = lazy(() => import("./Adminlayout/pages/AdminDashboard"));
const Users = lazy(() => import("./Adminlayout/pages/Users"));
const Vendors = lazy(() => import("./Adminlayout/pages/Vendors"));
const Product = lazy(() => import("./Adminlayout/pages/Product"));
const AddProduct = lazy(() => import("./Adminlayout/pages/AddProduct"));
const Orders = lazy(() => import("./Adminlayout/pages/Orders"));
const Commission = lazy(() => import("./Adminlayout/pages/Commission"));
const Reports = lazy(() => import("./Adminlayout/pages/Reports"));
const Approval = lazy(() => import("./Adminlayout/pages/Approval"));

const App = () => {
  return (
    <BrowserRouter>
      <ScrollToSection />

      <Suspense fallback={<div className="page-loading">Loading...</div>}>
        <Routes>
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<Homepage />} />

            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            <Route
              path="/profile"
              element={
                <ProtectRoute>
                  <CustomerProfile />
                </ProtectRoute>
              }
            />

            <Route
              path="/orders"
              element={
                <ProtectRoute>
                  <OrdersPage />
                </ProtectRoute>
              }
            />

            <Route path="/product" element={<ProductsPage />} />
            <Route path="/product/:slug" element={<Productdetails />} />

            <Route
              path="/checkout"
              element={
                <ProtectRoute>
                  <CheckoutPage />
                </ProtectRoute>
              }
            />

            <Route
              path="/cart"
              element={
                <ProtectRoute>
                  <CartPage />
                </ProtectRoute>
              }
            />

            <Route
              path="/wishlist"
              element={
                <ProtectRoute>
                  <WishlistPage />
                </ProtectRoute>
              }
            />

            <Route path="/category/:slug" element={<ProductsPage />} />
            <Route path="/sellers" element={<Sellerspage />} />
            <Route path="/store/:slug" element={<VendorsStore />} />
          </Route>

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<Users />} />
            <Route path="vendors" element={<Vendors />} />
            <Route path="products" element={<Product />} />
            <Route path="addproducts" element={<AddProduct />} />
            <Route path="orders" element={<Orders />} />
            <Route path="commission" element={<Commission />} />
            <Route path="reports" element={<Reports />} />
            <Route path="approval" element={<Approval />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;