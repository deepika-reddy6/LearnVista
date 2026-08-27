import API from './api';

export const getReminders = async () => {
  const response = await API.get('/reminders');
  return response.data;
};

export const createReminder = async (reminderData) => {
  const response = await API.post('/reminders', reminderData);
  return response.data;
};

export const markReminderRead = async (id) => {
  const response = await API.put(`/reminders/${id}/read`);
  return response.data;
};

export const deleteReminder = async (id) => {
  const response = await API.delete(`/reminders/${id}`);
  return response.data;
};
