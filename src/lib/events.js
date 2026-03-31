export const addEvent = (event) => {
    const existing = JSON.parse(localStorage.getItem("events") || "[]");
    existing.unshift(event);
    localStorage.setItem("events", JSON.stringify(existing));
};
export const getEvents = () => {
    return JSON.parse(localStorage.getItem("events") || "[]");
};
