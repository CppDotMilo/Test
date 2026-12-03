const STORAGE_KEY = 'eduspace.teacherAccounts';
const ITERATIONS = 120000;

const loginForm = document.getElementById('login-panel');
const registerForm = document.getElementById('register-panel');
const modeSwitch = document.querySelector('.mode-switch');
const signedInPanel = document.getElementById('signed-in-panel');
const feedback = document.getElementById('feedback');
const teacherSummary = document.getElementById('teacher-summary');

function showFeedback(message, isSuccess) {
    feedback.textContent = message;
    feedback.classList.toggle('success', isSuccess);
    feedback.hidden = false;
}

function clearFeedback() {
    feedback.textContent = '';
    feedback.classList.remove('success');
    feedback.hidden = true;
}

function showMode(mode) {
    const showLogin = mode === 'login';

    document.getElementById('login-tab').classList.toggle('active', showLogin);
    document.getElementById('login-tab').setAttribute('aria-selected', String(showLogin));
    document.getElementById('register-tab').classList.toggle('active', !showLogin);
    document.getElementById('register-tab').setAttribute('aria-selected', String(!showLogin));
    loginForm.hidden = !showLogin;
    registerForm.hidden = showLogin;
    clearFeedback();
}

function readAccounts() {
    const savedAccounts = window.localStorage.getItem(STORAGE_KEY);
    if (savedAccounts === null) {
        return [];
    }

    let accounts;
    try {
        accounts = JSON.parse(savedAccounts);
    } catch (error) {
        if (error instanceof SyntaxError) {
            throw new Error('Saved account data is invalid. Clear this site’s browser data and try again.');
        }
        throw error;
    }

    if (!Array.isArray(accounts)) {
        throw new Error('Saved account data is invalid. Clear this site’s browser data and try again.');
    }
    return accounts;
}

function toHex(bytes) {
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function fromHex(value) {
    if (typeof value !== 'string' || !/^(?:[0-9a-f]{2})+$/i.test(value)) {
        throw new Error('Saved account data is invalid. Clear this site’s browser data and try again.');
    }
    return Uint8Array.from(value.match(/.{2}/g), (byte) => parseInt(byte, 16));
}

async function hashPassword(password, salt) {
    if (!window.crypto || !window.crypto.subtle) {
        throw new Error('Secure password hashing is unavailable. Open this page through HTTPS or localhost.');
    }

    const key = await window.crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(password),
        'PBKDF2',
        false,
        ['deriveBits']
    );
    const bits = await window.crypto.subtle.deriveBits(
        {
            name: 'PBKDF2',
            salt,
            iterations: ITERATIONS,
            hash: 'SHA-256'
        },
        key,
        256
    );
    return toHex(new Uint8Array(bits));
}

function normalizeTeacherId(teacherId) {
    return teacherId.trim().toLocaleLowerCase();
}

function showSignedIn(teacher) {
    loginForm.hidden = true;
    registerForm.hidden = true;
    modeSwitch.hidden = true;
    clearFeedback();
    teacherSummary.textContent = `${teacher.teacherName} · Teacher ID ${teacher.teacherId}`;
    signedInPanel.hidden = false;
}

function showAuth() {
    signedInPanel.hidden = true;
    modeSwitch.hidden = false;
    loginForm.reset();
    registerForm.reset();
    showMode('login');
    document.getElementById('login-teacher-id').focus();
}

document.querySelectorAll('.mode-button').forEach((button) => {
    button.addEventListener('click', () => showMode(button.dataset.mode));
});

document.querySelectorAll('input[name="teacherId"]').forEach((input) => {
    input.addEventListener('input', (event) => {
        event.target.value = event.target.value.replace(/\D/g, '');
    });
});

registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFeedback();

    const formData = new FormData(registerForm);
    const teacher = {
        teacherId: formData.get('teacherId').trim(),
        teacherName: formData.get('teacherName').trim()
    };

    if (!teacher.teacherId || !teacher.teacherName) {
        showFeedback('Please complete every field to create your account.', false);
        return;
    }

    try {
        const accounts = readAccounts();
        const normalizedId = normalizeTeacherId(teacher.teacherId);
        if (accounts.some((account) => normalizeTeacherId(account.teacherId) === normalizedId)) {
            showFeedback('An account with this Teacher ID already exists. Log in or use a different ID.', false);
            return;
        }

        const salt = window.crypto.getRandomValues(new Uint8Array(16));
        const passwordHash = await hashPassword(formData.get('password'), salt);
        accounts.push({
            ...teacher,
            salt: toHex(salt),
            passwordHash
        });
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));

        showMode('login');
        document.getElementById('login-teacher-id').value = teacher.teacherId;
        document.getElementById('login-password').focus();
        showFeedback('Account created. Log in with your Teacher ID and password.', true);
    } catch (error) {
        showFeedback(`Could not create the account: ${error.message}`, false);
    }
});

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFeedback();

    const formData = new FormData(loginForm);
    const teacherId = formData.get('teacherId').trim();

    try {
        const accounts = readAccounts();
        const account = accounts.find(
            (savedAccount) => normalizeTeacherId(savedAccount.teacherId) === normalizeTeacherId(teacherId)
        );

        if (!account) {
            showFeedback('No account was found for that Teacher ID. Create an account first.', false);
            return;
        }

        const enteredHash = await hashPassword(formData.get('password'), fromHex(account.salt));
        if (enteredHash !== account.passwordHash) {
            showFeedback('The password is incorrect. Please try again.', false);
            return;
        }

        showSignedIn(account);
    } catch (error) {
        showFeedback(`Could not log in: ${error.message}`, false);
    }
});

document.getElementById('logout-button').addEventListener('click', showAuth);
