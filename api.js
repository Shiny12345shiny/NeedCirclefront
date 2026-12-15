
const API_BASE_URL = "https://needcircle-1.onrender.com/api";

// Automatically gets the backend address for images
export const MEDIA_BASE_URL = API_BASE_URL.replace("/api", "");

export async function apiRequest(endpoint, options = {}) {
    let accessToken = localStorage.getItem("access_token");

    const headers = {
        ...options.headers,
    };

    if (accessToken) {
        headers["Authorization"] = `Bearer ${accessToken}`;
    }

    if (options.body && !(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    let response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (response.status === 401 && accessToken) {
        const refreshToken = localStorage.getItem("refresh_token");

        if (!refreshToken) {
            localStorage.clear();
            throw new Error("Session expired. Please login again.");
        }

        const refreshResponse = await fetch(
           `${API_BASE_URL}/token/refresh/`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    refresh: refreshToken,
                }),
            }
        );

        if (refreshResponse.ok) {
            const refreshData = await refreshResponse.json();

            localStorage.setItem("access_token", refreshData.access);
            accessToken = refreshData.access;

            headers["Authorization"] = `Bearer ${accessToken}`;

            response = await fetch(`${API_BASE_URL}${endpoint}`, {
                ...options,
                headers,
            });
        } else {
            localStorage.clear();
            throw new Error("Session expired. Please login again.");
        }
    }

   let data;

const responseText = await response.text();

try {
    data = responseText ? JSON.parse(responseText) : {};
} catch {
    throw new Error(
        `Server returned HTML or invalid response. HTTP Status: ${response.status}. Check API URL.`
    );
}

    if (!response.ok) {
        throw new Error(
            data.detail || data.error || data.message || JSON.stringify(data)
        );
    }

    return data;
}
