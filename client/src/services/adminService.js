import API from './api';

export const getAdminAnalytics = async () => {
  const response = await API.get('/admin/analytics');
  return response.data;
};

export const getAllUsers = async () => {
  const response = await API.get('/admin/users');
  return response.data;
};

export const updateUserRole = async (id, role) => {
  const response = await API.put(`/admin/users/${id}/role`, { role });
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await API.delete(`/admin/users/${id}`);
  return response.data;
};
