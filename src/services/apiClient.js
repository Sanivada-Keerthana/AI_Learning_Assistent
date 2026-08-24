import axios from "axios";

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
    headers:{
        "Content-Type":"application/json"
    }
});

apiClient.interceptors.request.use((config)=>{
    const token = localStorage.getItem("access_token");

    if(token){
        config.headers.Authorization=`Bearer ${token}`;
    }

    return config;
});

apiClient.interceptors.response.use(

    response=>response,

    async(error)=>{

        const originalRequest = error.config;

        if(
            error.response?.status===401 &&
            !originalRequest._retry
        ){

            originalRequest._retry=true;

            try{
                
                const refreshToken = localStorage.getItem("refresh_token");
                
                if(!refreshToken){
                    localStorage.clear();
                    window.location = "/login";
                    return Promise.reject(error);
                }

                const response = await axios.post(
                    `${apiClient.defaults.baseURL}/auth/refresh`,
                    {
                        refresh_token:refreshToken
                    }
                );

                localStorage.setItem(
                    "access_token",
                    response.data.access_token
                );

                originalRequest.headers.Authorization=
                `Bearer ${response.data.access_token}`;

                return apiClient(originalRequest);

            }catch{

                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh_token");
                window.location="/login";
            }
        }

        return Promise.reject(error);

    }

);

export default apiClient;
