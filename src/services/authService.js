import apiClient from "./apiClient";

// ==========================================
// LOGIN
// ==========================================

export const login = async (credentials) => {
    const response = await apiClient.post(
        "/auth/login",
        credentials
    );

    return response.data;
};


// ==========================================
// REGISTER
// ==========================================

export const register = async (user) => {
    const response = await apiClient.post(
        "/auth/register",
        {
            name: user.name,
            email: user.email,
            password: user.password,
        }
    );

    return response.data;
};


// ==========================================
// LOGOUT
// ==========================================

export const logout = async () => {
    const refreshToken = localStorage.getItem(
        "refresh_token"
    );

    try {
        if (refreshToken) {
            await apiClient.post(
                "/auth/logout",
                {
                    refresh_token: refreshToken,
                }
            );
        }
    } finally {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
    }
};


// ==========================================
// REFRESH TOKEN
// ==========================================

export const refreshToken = async () => {
    const refreshTokenValue = localStorage.getItem(
        "refresh_token"
    );

    if (!refreshTokenValue) {
        throw new Error("No refresh token available");
    }

    const response = await apiClient.post(
        "/auth/refresh",
        {
            refresh_token: refreshTokenValue,
        }
    );

    return response.data;
};


// ==========================================
// CURRENT USER
// ==========================================

export const getCurrentUser = async () => {
    const response = await apiClient.get(
        "/auth/me"
    );

    return response.data;
};