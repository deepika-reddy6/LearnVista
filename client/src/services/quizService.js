import API from './api';

export const generateAIQuiz = async (quizData) => {
  const response = await API.post('/ai/quiz', quizData);
  return response.data;
};

export const getQuizById = async (id) => {
  const response = await API.get(`/quiz/${id}`);
  return response.data;
};

export const submitQuiz = async (submissionData) => {
  const response = await API.post('/quiz/submit', submissionData);
  return response.data;
};

export const getQuizHistory = async () => {
  const response = await API.get('/quiz/history');
  return response.data;
};
