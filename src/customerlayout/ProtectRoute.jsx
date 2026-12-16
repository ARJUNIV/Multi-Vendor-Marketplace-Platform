import axios from 'axios';
import React, { useEffect, useState } from 'react'
import { Navigate, useLocation } from "react-router-dom";
const ProtectRoute = ({children}) => {

    const [isAuthenticated, setIsAuthenticated] = useState(null)

    const location = useLocation()

    useEffect(() => {
      const checkLogin=async()=>{
        try{
            await axios.get("/api/v1/customer/profile/",{
                withCredentials:true
            })
            setIsAuthenticated(true)
        }catch(error){
            setIsAuthenticated(false)
        }
      }
      checkLogin()
    }, [])


    if(isAuthenticated === null){
        return <p>Checking login...</p>
    }
    if(!isAuthenticated){
        return(
            <Navigate to="/login"
            state={{from:location}}
            replace/>
        )
    }
    return children
}
    
 
export default ProtectRoute