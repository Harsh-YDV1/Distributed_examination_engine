const API_BASE_URL = 'http://localhost:8080';

// Helper for making authenticated requests to API Gateway
async function request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = localStorage.getItem('exam_auth_token');

    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const config = {
        ...options,
        headers,
    };

    try {
        const response = await fetch(url, config);

        if (response.status === 401) {
            // Token expired or invalid
            if (token && !endpoint.startsWith('/auth/')) {
                localStorage.removeItem('exam_auth_token');
                localStorage.removeItem('exam_user');
                window.dispatchEvent(new Event('auth:unauthorized'));
            }
        }

        const contentType = response.headers.get('content-type');
        let data = null;

        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            data = await response.text();
        }

        if (!response.ok) {
            const errorMsg = (data && typeof data === 'object' && (data.message || data.error)) ||
                             (typeof data === 'string' && data) ||
                             `Request failed with status ${response.status}`;
            throw new Error(errorMsg);
        }

        return data;
    } catch (err) {
        console.error(`API Error [${endpoint}]:`, err);
        throw err;
    }
}

export const api = {
    // Auth endpoints
    auth: {
        login: (email, password) =>
            request('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password }),
            }),
        register: (name, email, password, role) =>
            request('/auth/register', {
                method: 'POST',
                body: JSON.stringify({ name, email, password, role }),
            }),
    },

    // Exam endpoints
    exams: {
        getAll: () => request('/exams'),
        getPublished: () => request('/exams/published'),
        getById: (id) => request(`/exams/${id}`),
        getByTeacher: (email) => request(`/exams/teacher/${encodeURIComponent(email)}`),
        create: (exam) =>
            request('/exams', {
                method: 'POST',
                body: JSON.stringify(exam),
            }),
        update: (id, exam) =>
            request(`/exams/${id}`, {
                method: 'PUT',
                body: JSON.stringify(exam),
            }),
        delete: (id) =>
            request(`/exams/${id}`, {
                method: 'DELETE',
            }),
    },

    // Question endpoints
    questions: {
        getAll: () => request('/questions'),
        getByExam: (examId) => request(`/questions/exam/${examId}`),
        // Student-safe endpoint (without correct answers exposed)
        getByExamForStudent: (examId) => request(`/questions/exam/${examId}/student`),
        getById: (id) => request(`/questions/${id}`),
        create: (question) =>
            request('/questions', {
                method: 'POST',
                body: JSON.stringify(question),
            }),
        update: (id, question) =>
            request(`/questions/${id}`, {
                method: 'PUT',
                body: JSON.stringify(question),
            }),
        delete: (id) =>
            request(`/questions/${id}`, {
                method: 'DELETE',
            }),
    },

    // Evaluation & Submission endpoints
    evaluations: {
        submit: (submission) =>
            request('/evaluations/submit', {
                method: 'POST',
                body: JSON.stringify(submission),
            }),
        getById: (id) => request(`/evaluations/${id}`),
        getByStudent: (email) => request(`/evaluations/student/${encodeURIComponent(email)}`),
        getByExam: (examId) => request(`/evaluations/exam/${examId}`),
        getAll: () => request('/evaluations'),
    },
};
