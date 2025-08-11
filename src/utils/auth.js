// Authentication utility functions

// Dispatch login event to notify components
export const notifyLogin = () => {
  window.dispatchEvent(new CustomEvent('userLoggedIn'));
};

// Dispatch logout event to notify components  
export const notifyLogout = () => {
  window.dispatchEvent(new CustomEvent('userLoggedOut'));
};

// Get current user from localStorage
export const getCurrentUser = () => {
  const userData = localStorage.getItem('viseasUser');
  return userData ? JSON.parse(userData) : null;
};

// Check if user is logged in
export const isLoggedIn = () => {
  const user = getCurrentUser();
  return user && user.email && user.id;
};

// Login user and notify components
export const loginUser = (userData) => {
  localStorage.setItem('viseasUser', JSON.stringify(userData));
  notifyLogin();
};

// Logout user and notify components
export const logoutUser = () => {
  localStorage.removeItem('viseasUser');
  notifyLogout();
};