const API_BASE = "http://localhost:5000";
export const apiFetch = (path, options) => {
    return fetch(`${API_BASE}${path}`, options);
};
