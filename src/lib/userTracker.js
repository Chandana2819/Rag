const getUserId = () => {
    let id = localStorage.getItem("userId");
    if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem("userId", id);
        // count as new user
        const total = Number(localStorage.getItem("totalUsers") || 0) + 1;
        localStorage.setItem("totalUsers", String(total));
    }
    return id;
};
export const recordVisit = () => {
    getUserId();
    localStorage.setItem("lastActive", new Date().toLocaleString());
};
export const recordFormSubmit = () => {
    const count = Number(localStorage.getItem("formCount") || 0) + 1;
    localStorage.setItem("formCount", String(count));
};
export const getUserStats = () => ({
    totalUsers: Number(localStorage.getItem("totalUsers") || 0),
    formCount: Number(localStorage.getItem("formCount") || 0),
    lastActive: localStorage.getItem("lastActive") || "Never",
});
