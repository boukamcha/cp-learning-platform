export const logout = async () => {
  try {
    const response = await fetch('http://localhost:3000/auth/logout', {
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