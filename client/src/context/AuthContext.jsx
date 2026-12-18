// otp vagere set karega  and user ko login karne ke liye use hoga
// logout hone ke bad delete kardega 
import react from "react";

export const AuthContext = react.createContext();
const [user ,setUser] = react.useState(null);
const [loading ,setLoading] = react.useState(true);


react.useEffect(()=>{
    const storedUser = localStorage.getItem("user");
    if(storedUser){
        setUser(json.parse(storedUser));
    }
    setLoading(false);
},[]);

const login = async(email,password)=>{

   try{
    const{data} = await api.post("/auth/login",{email,password});
    setUser(data.user);
    localStorage.setItem("user",JSON.stringify(data));
    localStorage.setItem("token",data.token);
    return data;
   }catch(error){
    console.error("Login error:", error);
    throw error;
   }

};

const register = async(name,email,password)=>{
    try{
        const{data} = await api.post("/auth/register",{name,email,password});
        setUser(data.user);
     
        return data;
    }catch(error){
        console.error("Register error:", error);
        throw error;
    }
}

const verifyOtp = async(email,otp)=>{
    try{
        const{data} = await api.post("/auth/verify-otp")
        setUser(data);
        localStorage.setItem("user",JSON.stringify(data));
    localStorage.setItem("token",data.token);
    return data;
    } catch(error){
        console.error("OTP verification error:",error);
        throw error;
    }
};
const logout = ()=>{
    setUser(NULL);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
};
return(
    <AuthContext.Provider value={{user,loading,login,verifyOtp,logout,register}}>
        {children}
    </AuthContext.Provider>
)