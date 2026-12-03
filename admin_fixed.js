const ADMIN_ID = '010101111';
const ADMIN_PASSWORD = 'SirJuly';

const loginForm = document.getElementById('login-form');
const feedback = document.getElementById('feedback');
const signedInPanel = document.getElementById('signed-in-panel');
const adminIdInput = document.getElementById('admin-id');

function showFeedback(message) {
    feedback.textContent = message;
    feedback.hidden = false;
}

function clearFeedback() {
    feedback.textContent = '';
    feedback.hidden = true;
}

adminIdInput.addEventListener('input', (event) => {
    event.target.value = event.target.value.replace(/\D/g, '');
});

loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    clearFeedback();

    const formData = new FormData(loginForm);
    const adminId = formData.get('adminId').trim();
    const password = formData.get('password');

    if (adminId === ADMIN_ID && password === ADMIN_PASSWORD) {
        loginForm.hidden = true;
        signedInPanel.hidden = false;
        return;
    }

    showFeedback('The Admin ID or password is incorrect. Please try again.');
});

document.getElementById('logout-button').addEventListener('click', () => {
    signedInPanel.hidden = true;
    loginForm.reset();
    loginForm.hidden = false;
    clearFeedback();
    adminIdInput.focus();
});
