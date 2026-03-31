import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
export default function CreateWebhookModal({ onClose, onSave, }) {
    const [event, setEvent] = useState("");
    const [url, setUrl] = useState("");
    const [auth, setAuth] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const handleSave = async () => {
        if (!event || !url) {
            alert("Event name and Target URL required");
            return;
        }
        if (auth && (!username || !password)) {
            alert("Username & Password required");
            return;
        }
        try {
            const res = await fetch("http://localhost:5000/api/webhooks", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    event,
                    targetUrl: url,
                    auth,
                    username,
                    password,
                }),
            });
            const data = await res.json();
            console.log("Webhook saved:", data);
            onSave(data);
            onClose();
        }
        catch (err) {
            console.error(err);
            alert("Failed to save webhook");
        }
    };
    return (_jsx("div", { className: "fixed inset-0 bg-black/40 flex items-center justify-center", children: _jsxs("div", { className: "bg-white w-[520px] rounded-xl shadow-lg p-6", children: [_jsx("h3", { className: "text-lg font-semibold mb-6", children: "Create new webhook" }), _jsx("label", { className: "block text-sm mb-1", children: "Event name *" }), _jsx("input", { placeholder: "user.created", value: event, onChange: (e) => setEvent(e.target.value), className: "\r\n            w-full rounded-lg px-4 py-3 mb-4\r\n            border border-orange-300\r\n            bg-orange-50\r\n            outline-none\r\n            focus:bg-white\r\n            focus:border-orange-500\r\n            focus:ring-2 focus:ring-orange-200\r\n          " }), _jsx("label", { className: "block text-sm mb-1", children: "Target URL *" }), _jsx("input", { placeholder: "http://localhost:5000/test-receiver", value: url, onChange: (e) => setUrl(e.target.value), className: "\r\n            w-full rounded-lg px-4 py-3 mb-4\r\n            border border-orange-300\r\n            bg-orange-50\r\n            outline-none\r\n            focus:bg-white\r\n            focus:border-orange-500\r\n            focus:ring-2 focus:ring-orange-200\r\n          " }), _jsxs("div", { className: "flex items-center mb-3", children: [_jsx("input", { type: "checkbox", checked: auth, onChange: (e) => setAuth(e.target.checked), className: "mr-2 accent-orange-500" }), _jsx("span", { className: "text-sm font-medium", children: "Basic authentication" })] }), _jsx("p", { className: "text-xs text-gray-500 mb-4", children: "Add credentials to secure your webhook." }), auth && (_jsxs(_Fragment, { children: [_jsx("label", { className: "block text-sm mb-1", children: "Username" }), _jsx("input", { value: username, onChange: (e) => setUsername(e.target.value), className: "\r\n                w-full rounded-lg px-4 py-3 mb-4\r\n                border border-orange-300\r\n                bg-orange-50\r\n                focus:bg-white\r\n                focus:border-orange-500\r\n                focus:ring-2 focus:ring-orange-200\r\n              " }), _jsx("label", { className: "block text-sm mb-1", children: "Password" }), _jsx("input", { type: "password", value: password, onChange: (e) => setPassword(e.target.value), className: "\r\n                w-full rounded-lg px-4 py-3 mb-4\r\n                border border-orange-300\r\n                bg-orange-50\r\n                focus:bg-white\r\n                focus:border-orange-500\r\n                focus:ring-2 focus:ring-orange-200\r\n              " })] })), _jsxs("div", { className: "flex justify-end gap-3 mt-4", children: [_jsx("button", { onClick: onClose, className: "px-5 py-2 border rounded-lg hover:bg-gray-100", children: "Cancel" }), _jsx("button", { onClick: handleSave, className: "\r\n              px-5 py-2 rounded-lg\r\n              bg-orange-500 text-white\r\n              hover:bg-orange-600 transition\r\n            ", children: "Save" })] })] }) }));
}
