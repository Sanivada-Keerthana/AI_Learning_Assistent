import { useEffect, useState } from "react";
import { getDashboard } from "../services/dashboardService";

export default function useDashboard() {

    const [dashboard,setDashboard]=useState(null);
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState(null);

    const refreshDashboard=async()=>{

        try{

            const data=await getDashboard();

            setDashboard(data);

        }catch(err){

            setError(err);

        }finally{

            setLoading(false);

        }

    };

    useEffect(()=>{

        refreshDashboard();

    },[]);

    return{
        dashboard,
        loading,
        error,
        refreshDashboard
    };

}