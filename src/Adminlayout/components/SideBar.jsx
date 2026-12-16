import {
  LayoutDashboard,
  Package,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react";
import "./SideBar.css"
import React from "react";
import { NavLink } from "react-router-dom";
import { FaMoneyBill } from "react-icons/fa";

const SideBar = () => {
  const navItems = [
    {
      name: "Dashboard",
      path: "/admin",
      icon: <LayoutDashboard size={18} />,
    },
    {
      name: "Users",
      path: "/admin/users",
      icon: <Users size={18} />,
    },
    {
      name: "Vendors",
      path: "/admin/vendors",
      icon: <Store size={18} />,
    },
    {
      name: "Products",
      path: "/admin/products",
      icon: <Package size={18} />,
    },
    {
      name: "Orders",
      path: "/admin/orders",
      icon: <ShoppingCart size={18} />,
    },
    { name: "Approval",
      path: "/admin/approval",
      icon: <ShieldCheck  size={18} />,
    },
    {
      name: "Commission",
      path: "/admin/commission",
      icon: <FaMoneyBill size={18} />,
    },
    {
      name: "Settings",
      path: "/admin/settings",
      icon: <Settings size={18} />,
    },
    
  ];
  return (
    <aside className="mh-sidebar">
      <div className="mh-branding">
        <div className="mh-logo">
          <Store size={20} color="#fff" />
        </div>
        <span>MarketHub</span>
      </div>
      {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.path == "/admin"}
            className={({ isActive }) =>
              `mh-nav-item ${isActive ? "active" : ""}`
            }
          >
           
                <span>{item.icon}{item.name}</span>

            
          </NavLink>
        ))}
      
    </aside>
  );
};

export default SideBar;
