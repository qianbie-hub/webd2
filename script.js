// Variables to store the student's current subscription details
var studentFullName = "Guest Student";
var currentPlan = "None";
var currentPrice = 0;
var openedCourses = [];

// Helper: saves current data to sessionStorage so all 4 pages share it
function saveStateToSession() {
    sessionStorage.setItem("studentFullName", studentFullName);
    sessionStorage.setItem("currentPlan", currentPlan);
    sessionStorage.setItem("currentPrice", String(currentPrice));
    sessionStorage.setItem("openedCourses", JSON.stringify(openedCourses));
}

// Helper: loads saved data from sessionStorage when moving between pages
function loadStateFromSession() {
    var savedName = sessionStorage.getItem("studentFullName");
    var savedPlan = sessionStorage.getItem("currentPlan");
    var savedPrice = sessionStorage.getItem("currentPrice");
    var savedCourses = sessionStorage.getItem("openedCourses");

    if (savedName) {
        studentFullName = savedName;
    }
    if (savedPlan) {
        currentPlan = savedPlan;
    }
    if (savedPrice) {
        currentPrice = Number(savedPrice);
    }
    if (savedCourses) {
        openedCourses = JSON.parse(savedCourses);
    }
}

// Helper: checks if the user pressed Refresh / Reload in the browser
function isPageReload() {
    if (window.performance && performance.getEntriesByType) {
        var entries = performance.getEntriesByType("navigation");
        if (entries.length > 0 && entries[0].type === "reload") {
            return true;
        }
    }
    return false;
}

// Runs automatically when any of the 4 pages finishes loading
function initPage() {
    // Every browser refresh clears sessionStorage so the user returns to Login
    if (isPageReload()) {
        sessionStorage.clear();
    }

    var isLoggedIn = sessionStorage.getItem("loggedIn");
    var loginPage = document.getElementById("loginPage");
    var mainWebsite = document.getElementById("mainWebsite");

    if (isLoggedIn !== "yes") {
        // Not logged in: show Login Page on index.html, or redirect there from other pages
        if (loginPage && mainWebsite) {
            loginPage.style.display = "flex";
            mainWebsite.style.display = "none";
        } else {
            window.location.href = "index.html";
        }
        return;
    }

    // Logged in: load saved name, plan, and courses
    loadStateFromSession();

    if (loginPage && mainWebsite) {
        loginPage.style.display = "none";
        mainWebsite.style.display = "block";
    }

    updateUI();
}

// 0. LOGIN & LOGOUT FUNCTIONS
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

    // Mark user as logged in for this session and save their name
    studentFullName = username;
    currentPlan = "None";
    currentPrice = 0;
    openedCourses = [];

    sessionStorage.setItem("loggedIn", "yes");
    saveStateToSession();

    document.getElementById("loginPassword").value = "";
    loginMsg.innerText = "";

    document.getElementById("loginPage").style.display = "none";
    document.getElementById("mainWebsite").style.display = "block";
    window.scrollTo(0, 0);

    updateUI();
    return false;
}

function logoutUser() {
    sessionStorage.clear();
    studentFullName = "Guest Student";
    currentPlan = "None";
    currentPrice = 0;
    openedCourses = [];

    // Send user back to index.html Login Page
    if (document.getElementById("loginPage")) {
        document.getElementById("loginName").value = "";
        document.getElementById("loginPassword").value = "";
        document.getElementById("loginMessage").innerText = "";
        document.getElementById("mainWebsite").style.display = "none";
        document.getElementById("loginPage").style.display = "flex";
        window.scrollTo(0, 0);
        updateUI();
    } else {
        window.location.href = "index.html";
    }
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

// Removes the green highlight border from all plan cards (when on plans.html)
function clearPlanHighlights() {
    var freeCard = document.getElementById("card-Free");
    var basicCard = document.getElementById("card-Basic");
    var proCard = document.getElementById("card-Pro");

    if (freeCard) freeCard.classList.remove("selected-card");
    if (basicCard) basicCard.classList.remove("selected-card");
    if (proCard) proCard.classList.remove("selected-card");
}

// 1. Called when the user clicks "Select Free", "Select Basic", or "Select Pro"
function selectPlan(planName, price) {
    currentPlan = planName;
    currentPrice = price;
    saveStateToSession();

    var planMsg = document.getElementById("planMessage");
    if (planMsg) {
        planMsg.innerText = planName + " plan is now active! Go to Courses to start learning.";
        planMsg.style.color = "green";
    }

    updateUI();
}

// 2. Called when the user clicks a course filter button on courses.html
function filterCourses(category, clickedButton) {
    var filterBtns = document.getElementsByClassName("btn-filter");
    for (var i = 0; i < filterBtns.length; i++) {
        filterBtns[i].classList.remove("active");
    }
    clickedButton.classList.add("active");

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

// 3. Called when the user clicks "Open Course" on courses.html
function openCourse(courseName, requiredPlan, modulesText) {
    var msgBox = document.getElementById("courseMessage");
    var userRank = getPlanRank(currentPlan);
    var requiredRank = getPlanRank(requiredPlan);

    if (currentPlan === "None") {
        msgBox.innerText = "Please select a subscription plan on the Plans page first to open " + courseName + ".";
        msgBox.style.color = "red";
        return;
    }

    if (userRank < requiredRank) {
        msgBox.innerText = "Your " + currentPlan + " plan cannot open " + courseName + ". Please upgrade to the " + requiredPlan + " plan.";
        msgBox.style.color = "red";
        return;
    }

    msgBox.innerText = "Access granted! Now viewing: " + courseName;
    msgBox.style.color = "green";

    document.getElementById("lessonTitle").innerText = courseName + " (" + requiredPlan + " Level)";
    document.getElementById("lessonContent").innerText = modulesText;
    document.getElementById("lessonBox").style.display = "block";

    var alreadyAdded = false;
    for (var i = 0; i < openedCourses.length; i++) {
        if (openedCourses[i] === courseName) {
            alreadyAdded = true;
        }
    }
    if (alreadyAdded === false) {
        openedCourses.push(courseName);
        saveStateToSession();
    }

    updateUI();
}

// 4. Called when the user clicks "Close Lesson" on courses.html
function closeLesson() {
    var lessonBox = document.getElementById("lessonBox");
    if (lessonBox) {
        lessonBox.style.display = "none";
    }
}

// 5. Called when the user submits the Student Subscription Form on plans.html
function handleSignup(event) {
    event.preventDefault();

    var nameInput = document.getElementById("studentName").value.trim();
    var emailInput = document.getElementById("studentEmail").value.trim();
    var chosenPlan = document.getElementById("planSelect").value;
    var formMsg = document.getElementById("formMessage");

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

    studentFullName = nameInput;
    selectPlan(chosenPlan, getPriceByPlan(chosenPlan));

    formMsg.innerText = "Welcome, " + studentFullName + "! Your " + chosenPlan + " plan is active.";
    formMsg.style.color = "green";
    return false;
}

// 6. Called when the user clicks "Cancel Subscription" on dashboard.html
function cancelSubscription() {
    currentPlan = "None";
    currentPrice = 0;
    openedCourses = [];
    saveStateToSession();

    var dashMsg = document.getElementById("dashMessage");
    if (dashMsg) {
        dashMsg.innerText = "Subscription cancelled. Visit Plans to choose a new plan.";
        dashMsg.style.color = "red";
    }

    updateUI();
}

// 7. Updates visible elements on whichever page is currently open
function updateUI() {
    var headerPlan = document.getElementById("headerPlan");
    if (headerPlan) {
        headerPlan.innerText = currentPlan;
    }

    // Highlight active plan card & sync form inputs if on plans.html
    clearPlanHighlights();
    var activeCard = document.getElementById("card-" + currentPlan);
    if (activeCard) {
        activeCard.classList.add("selected-card");
    }

    var planSelect = document.getElementById("planSelect");
    if (planSelect && currentPlan !== "None") {
        planSelect.value = currentPlan;
    }

    var studentNameInput = document.getElementById("studentName");
    if (studentNameInput && studentNameInput.value === "" && studentFullName !== "Guest Student") {
        studentNameInput.value = studentFullName;
    }

    // Update Dashboard details if on dashboard.html
    var dashName = document.getElementById("dashName");
    var dashPlan = document.getElementById("dashPlan");
    var dashPrice = document.getElementById("dashPrice");
    var listElement = document.getElementById("enrolledList");

    if (dashName) dashName.innerText = studentFullName;
    if (dashPlan) dashPlan.innerText = currentPlan;
    if (dashPrice) dashPrice.innerText = "₹" + currentPrice;

    if (listElement) {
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
}

// Run page setup immediately when script loads
initPage();
