// Variables to store the student's current subscription details
var studentFullName = "Guest Student";
var currentPlan = "None";
var currentPrice = 0;
var openedCourses = [];

// 0. LOGIN & LOGOUT FUNCTIONS
// Note: Because login state is NOT saved in localStorage or cookies,
// refreshing the page reloads HTML/JS and always returns to the Login Page.
function handleLogin(event) {
    event.preventDefault();

    var username = document.getElementById("loginName").value.trim();
    var password = document.getElementById("loginPassword").value.trim();
    var loginMsg = document.getElementById("loginMessage");

    if (username === "") {
        loginMsg.innerText = "Please enter your name or username.";
        loginMsg.style.color = "red";
        return false;
    }

    if (password.length < 4) {
        loginMsg.innerText = "Password must be at least 4 characters.";
        loginMsg.style.color = "red";
        return false;
    }

    // Save logged-in student name and open the main website
    studentFullName = username;
    document.getElementById("studentName").value = username;
    document.getElementById("loginPassword").value = "";
    loginMsg.innerText = "";

    document.getElementById("loginPage").style.display = "none";
    document.getElementById("mainWebsite").style.display = "block";
    window.scrollTo(0, 0);

    updateDashboard();
    return false;
}

function logoutUser() {
    // Reset user data and return to the login screen
    studentFullName = "Guest Student";
    currentPlan = "None";
    currentPrice = 0;
    openedCourses = [];

    clearPlanHighlights();
    closeLesson();
    document.getElementById("courseMessage").innerText = "";
    document.getElementById("formMessage").innerText = "";
    document.getElementById("loginName").value = "";
    document.getElementById("loginPassword").value = "";
    document.getElementById("loginMessage").innerText = "";

    document.getElementById("mainWebsite").style.display = "none";
    document.getElementById("loginPage").style.display = "flex";
    window.scrollTo(0, 0);

    updateDashboard();
}

// Helper function: converts a plan name into a number so we can compare levels easily
function getPlanRank(planName) {
    if (planName === "Free") {
        return 1;
    } else if (planName === "Basic") {
        return 2;
    } else if (planName === "Pro") {
        return 3;
    } else {
        return 0; // "None"
    }
}

// Helper function: returns the monthly price for a plan name
function getPriceByPlan(planName) {
    if (planName === "Free") {
        return 0;
    } else if (planName === "Basic") {
        return 499;
    } else if (planName === "Pro") {
        return 999;
    } else {
        return 0;
    }
}

// Removes the green highlight border from all plan cards
function clearPlanHighlights() {
    document.getElementById("card-Free").classList.remove("selected-card");
    document.getElementById("card-Basic").classList.remove("selected-card");
    document.getElementById("card-Pro").classList.remove("selected-card");
}

// 1. Called when the user clicks "Select Free", "Select Basic", or "Select Pro"
function selectPlan(planName, price) {
    currentPlan = planName;
    currentPrice = price;

    // Highlight the chosen card
    clearPlanHighlights();
    document.getElementById("card-" + planName).classList.add("selected-card");

    // Also update the dropdown in the Signup Form to match
    document.getElementById("planSelect").value = planName;

    // Clear old course messages
    var courseMsg = document.getElementById("courseMessage");
    courseMsg.innerText = planName + " plan is now active! You can open matching courses below.";
    courseMsg.style.color = "green";

    // Update the header badge and My Learning dashboard
    updateDashboard();
}

// 2. Called when the user clicks a course filter button (All, Web Design, Programming, Database)
function filterCourses(category, clickedButton) {
    // Update active button style
    var filterBtns = document.getElementsByClassName("btn-filter");
    for (var i = 0; i < filterBtns.length; i++) {
        filterBtns[i].classList.remove("active");
    }
    clickedButton.classList.add("active");

    // Show or hide each course card based on its data-category
    var cards = document.getElementsByClassName("course-card");
    for (var j = 0; j < cards.length; j++) {
        var cardCategory = cards[j].getAttribute("data-category");
        if (category === "all" || cardCategory === category) {
            cards[j].style.display = "block";
        } else {
            cards[j].style.display = "none";
        }
    }
}

// 3. Called when the user clicks "Open Course" on any course card
function openCourse(courseName, requiredPlan, modulesText) {
    var msgBox = document.getElementById("courseMessage");
    var userRank = getPlanRank(currentPlan);
    var requiredRank = getPlanRank(requiredPlan);

    // Check if the user has not selected any plan yet
    if (currentPlan === "None") {
        msgBox.innerText = "Please select a subscription plan first to open " + courseName + ".";
        msgBox.style.color = "red";
        return;
    }

    // Check if the user's plan level is high enough for this course
    if (userRank < requiredRank) {
        msgBox.innerText = "Your " + currentPlan + " plan cannot open " + courseName + ". Please upgrade to the " + requiredPlan + " plan.";
        msgBox.style.color = "red";
        return;
    }

    // If allowed, show success message and open the Lesson Viewer box
    msgBox.innerText = "Access granted! Now viewing: " + courseName;
    msgBox.style.color = "green";

    document.getElementById("lessonTitle").innerText = courseName + " (" + requiredPlan + " Level)";
    document.getElementById("lessonContent").innerText = modulesText;
    document.getElementById("lessonBox").style.display = "block";

    // Add the course to openedCourses list if it is not already there
    var alreadyAdded = false;
    for (var i = 0; i < openedCourses.length; i++) {
        if (openedCourses[i] === courseName) {
            alreadyAdded = true;
        }
    }
    if (alreadyAdded === false) {
        openedCourses.push(courseName);
    }

    updateDashboard();
}

// 4. Called when the user clicks "Close Lesson"
function closeLesson() {
    document.getElementById("lessonBox").style.display = "none";
}

// 5. Called when the user submits the Student Subscription Form
function handleSignup(event) {
    // Prevent the browser from refreshing the page on form submit
    event.preventDefault();

    var nameInput = document.getElementById("studentName").value.trim();
    var emailInput = document.getElementById("studentEmail").value.trim();
    var chosenPlan = document.getElementById("planSelect").value;
    var formMsg = document.getElementById("formMessage");

    // Simple form validation
    if (nameInput === "") {
        formMsg.innerText = "Please enter your full name.";
        formMsg.style.color = "red";
        return false;
    }

    if (emailInput === "" || emailInput.indexOf("@") === -1 || emailInput.indexOf(".") === -1) {
        formMsg.innerText = "Please enter a valid email address.";
        formMsg.style.color = "red";
        return false;
    }

    // Save student name and activate chosen plan
    studentFullName = nameInput;
    selectPlan(chosenPlan, getPriceByPlan(chosenPlan));

    formMsg.innerText = "Welcome, " + studentFullName + "! Your " + chosenPlan + " plan is active.";
    formMsg.style.color = "green";
    return false;
}

// 6. Called when the user clicks "Cancel Subscription" in the dashboard
function cancelSubscription() {
    currentPlan = "None";
    currentPrice = 0;
    openedCourses = [];

    clearPlanHighlights();
    closeLesson();

    var courseMsg = document.getElementById("courseMessage");
    courseMsg.innerText = "Subscription cancelled. Select a plan to continue learning.";
    courseMsg.style.color = "red";

    document.getElementById("formMessage").innerText = "";
    updateDashboard();
}

// 7. Updates all visible text in the Header and My Learning Dashboard
function updateDashboard() {
    document.getElementById("headerPlan").innerText = currentPlan;
    document.getElementById("dashName").innerText = studentFullName;
    document.getElementById("dashPlan").innerText = currentPlan;
    document.getElementById("dashPrice").innerText = "₹" + currentPrice;

    var listElement = document.getElementById("enrolledList");

    if (openedCourses.length === 0) {
        listElement.innerHTML = "<li>No courses opened yet.</li>";
    } else {
        var htmlItems = "";
        for (var i = 0; i < openedCourses.length; i++) {
            htmlItems += "<li>" + openedCourses[i] + "</li>";
        }
        listElement.innerHTML = htmlItems;
    }
}
