import API from './api';

export const getStudyPlans = async (params) => {
  const response = await API.get('/studyplan', { params });
  return response.data;
};

export const createStudyPlan = async (sessionData) => {
  const response = await API.post('/studyplan', sessionData);
  return response.data;
};

export const generateAISchedule = async (data) => {
  const response = await API.post('/ai/generate-schedule', data);
  return response.data;
};

export const updateStudyPlan = async (id, sessionData) => {
  const response = await API.put(`/studyplan/${id}`, sessionData);
  return response.data;
};

export const deleteStudyPlan = async (id) => {
  const response = await API.delete(`/studyplan/${id}`);
  return response.data;
};
