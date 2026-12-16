import React from 'react'
import SideBar from './components/SideBar'
import { Outlet } from 'react-router-dom'
import "./AdminLayout.css"

const AdminLayout = () => {
  return (
    <div className='admin-layout'>
        <SideBar/>
        <main className='admin-content'>
            <Outlet/>
        </main>
    </div>
  )
}

export default AdminLayout