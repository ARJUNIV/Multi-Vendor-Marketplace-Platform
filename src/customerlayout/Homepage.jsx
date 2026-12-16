import React from 'react'
import NavBar from './components/NavBar'
import HeroBanner from './components/HeroBanner'
import CategorySection from './components/CategorySection'
import FeaturedProduct from './components/FeaturedProduct'
import BottomBanner from './components/BottomBanner'
import FooterSection from './components/FooterSection'

const Homepage = () => {
  return (
    <div>
        
        <HeroBanner/>
        <CategorySection/>
        <FeaturedProduct/> 
        <BottomBanner/>
        <FooterSection/>
    </div>
  )
}

export default Homepage