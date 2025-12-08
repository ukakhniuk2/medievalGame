export const API_URL = import.meta.env.VITE_API_URL;

export async function pingBackend() {
    const res = await fetch(`${API_URL}/ping`);
    return res.json();
}
