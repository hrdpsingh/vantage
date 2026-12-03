export const prodUrl = "https://vantage-ivory-omega.vercel.app";
export const devUrl = "http://127.0.0.1:8000";

export const backendUrl = import.meta.env.DEV ? devUrl : prodUrl;