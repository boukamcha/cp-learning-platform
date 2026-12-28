import { API_BASE_URL } from "@/lib/config"

export const logout = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });

    if (response.ok) {
      window.location.href = '/auth/login';
    }
  } catch (error) {
    console.error('Logout failed:', error);
  }
};