const BASE_URL = 'http://127.0.0.1:8000/api';

// Store token
let authToken = '';

export const setToken = (token) => {
  authToken = token;
};

export const getToken = () => authToken;

// Auth APIs
export const registerUser = async (data) => {
  const res = await fetch(`${BASE_URL}/auth/register/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
};

export const loginUser = async (username, password) => {
  const res = await fetch(`${BASE_URL}/auth/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  if (data.access) setToken(data.access);
  return data;
};

// Interview APIs
export const startSession = async (
  job_role, category, difficulty, total_questions
) => {
  const res = await fetch(
    `${BASE_URL}/interviews/start/`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        job_role, category,
        difficulty, total_questions
      })
    }
  );
  return res.json();
};

export const getProfile = async () => {
  const res = await fetch(
    `${BASE_URL}/auth/profile/`,
    {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    }
  );
  return res.json();
};

export const submitAnswer = async (
  question_id, answer, difficulty = 'medium'
) => {
  const res = await fetch(
    `${BASE_URL}/interviews/answer/`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ question_id, answer, difficulty })
    }
  );
  return res.json();
};

export const uploadResume = async (
  fileUri, fileName, job_role, category, difficulty
) => {
  const formData = new FormData();
  formData.append('resume', {
    uri: fileUri,
    name: fileName,
    type: 'application/pdf'
  });
  formData.append('job_role', job_role);
  formData.append('category', category);
  formData.append('difficulty', difficulty);

  const res = await fetch(
    `${BASE_URL}/interviews/upload_resume/`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`
      },
      body: formData
    }
  );
  return res.json();
};

export const googleLogin = async (idToken) => {
  const res = await fetch(`${BASE_URL}/auth/google-login/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ id_token: idToken })
  });
  const data = await res.json();
  if (data.access) setToken(data.access);
  return data;
};

export const getHistory = async () => {
  const res = await fetch(
    `${BASE_URL}/interviews/history/`,
    {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    }
  );
  return res.json();
};