// This function runs when a card is clicked.
// "role" will be "Student", "Teacher", or "Admin".
const rolePages = {
    /*
    Student: '../STUDENT_LOG-IN/student_log-in.html',
    Teacher: '../TEACHER_LOG-IN/teacher_log-in.html',
    Admin: '../ADMIN_FIXED/admin_fixed.html'
    */
    Student: 'student_log-in.html',
    Teacher: 'teacher_log-in.html',
    Admin: 'admin_fixed.html'
};
let selectedRole = null;

function selectRole(role) {
    if (!Object.prototype.hasOwnProperty.call(rolePages, role)) {
        return;
    }

    selectedRole = role;

    // Step 1: Remove the "selected" look from ALL cards
    document.getElementById('card-student').classList.remove('selected');
    document.getElementById('card-teacher').classList.remove('selected');
    document.getElementById('card-admin').classList.remove('selected');

    // Step 2: Add the "selected" look to the card that was clicked
    // (the id is "card-" plus the role name in lowercase)
    document.getElementById('card-' + role.toLowerCase()).classList.add('selected');

    // Step 3: Turn on the Continue button and show the chosen role
    const button = document.getElementById('continue-button');
    button.disabled = false;
    button.textContent = 'Continue as ' + role;
    button.classList.add('ready');
}

document.getElementById('continue-button').addEventListener('click', () => {
    if (selectedRole) {
        window.location.href = rolePages[selectedRole];
        
    }
});
