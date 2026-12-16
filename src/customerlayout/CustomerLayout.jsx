import React from 'react'
import NavBar from './components/NavBar'
import { Outlet } from 'react-router-dom'

const CustomerLayout = () => {
  return (
    <>
    <NavBar/>
    <Outlet/>
    </>
  )
}

export default CustomerLayout