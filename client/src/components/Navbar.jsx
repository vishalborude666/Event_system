import React from 'react'
import { Link,Navigate} from 'react-router-dom'
import{AuthContext} from '../context/AuthContext'
import {FaTicketAlt} from 'react-icons/fa'

const Navbar = ()=>{

    const {user,logout}= useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = ()=>{
        loogout();
        navigate('/login');
    }
    return (
        <nav classNmae="bg-gray-900 shadow-lg">
            <div className  = "container mx-auto px-4">
                <div className=" flex-col md:flex-row justify-between items-center py-4 gap-4">
                
                    <link to="/" className=" text-gray-200 hover:text-white transition cursor-pointer">
                    <FaTicketAlt /> Event </link>
<div className= "flex flex-wrap items- center justify-center gap-4 sm:gap-6">
    <link className=" text-gray-200 hover:text-white transition cursor-pointer">Events</link>
  {user ?(
    <>
    <link to = {user.role ==='admin'? '/admin':'/dashboard'}className="text-gray-200 hover:text-white transition r">Dashboard</link>
    <button onClick={handleLogout} className='bg-gray-700 hover:bg-blacck text-white py-2 px-4 rounded-md transition'>Logout</button>
    </>
  ):(
    <>
    <link to="/login" className="text-gray-200 hover:text-white transition cursor-pointer">Login</link>
    <link to = '/register' className="text-gray-200 hover:text-white transition cursor-pointer">Register</link>
    </>)
}



</div>
                </div>


            </div>


        </nav>

    );

}

export default Navbar
