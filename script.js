
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";


// ======================================
// FIREBASE CONFIGURATION
// ======================================

const firebaseConfig = {
  apiKey: "AIzaSyBZCwynkF-WNkvm6IfmoCBJhlSqweQh8Ew",
  authDomain: "tahil-c2d33.firebaseapp.com",
  projectId: "tahil-c2d33",
  storageBucket: "tahil-c2d33.firebasestorage.app",
  messagingSenderId: "1029167995586",
  appId: "1:1029167995586:web:80ed9c55fea53afdc4795b",
  measurementId: "G-06T1CDL0KY"
};


// ======================================
// REDIRECT DESTINATION
// ======================================

// Replace this with your actual OLD SOUL landing page URL.

const REDIRECT_URL = "YOUR_LANDING_PAGE_URL";


// ======================================
// INITIALIZE FIREBASE
// ======================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});


// ======================================
// PAGE ELEMENTS
// ======================================

const authForm = document.getElementById("authForm");

const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const nameField = document.getElementById("nameField");
const nameInput = document.getElementById("name");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");

const message = document.getElementById("message");


// ======================================
// AUTHENTICATION MODE
// ======================================

let isSignup = true;


function setMode(mode) {

  isSignup = mode === "signup";

  signupTab.classList.toggle("active", isSignup);
  loginTab.classList.toggle("active", !isSignup);

  nameField.style.display = isSignup ? "block" : "none";

  nameInput.required = isSignup;

  formTitle.textContent = isSignup
    ? "JOIN THE CLUB."
    : "WELCOME BACK.";

  formSubtitle.textContent = isSignup
    ? "CREATE YOUR ACCOUNT AND BECOME PART OF THE MOVEMENT."
    : "GOOD TO HAVE YOU BACK. LOG IN TO YOUR ACCOUNT.";

  submitBtn.textContent = isSignup
    ? "CREATE ACCOUNT ↗"
    : "LOG IN ↗";

  passwordInput.autocomplete = isSignup
    ? "new-password"
    : "current-password";

  clearMessage();
}


signupTab.addEventListener("click", () => {
  setMode("signup");
});

loginTab.addEventListener("click", () => {
  setMode("login");
});


// ======================================
// MESSAGE HANDLING
// ======================================

function showMessage(text, type = "error") {

  message.textContent = text;
  message.className = `message ${type}`;
}

function clearMessage() {

  message.textContent = "";
  message.className = "message";
}


// ======================================
// ERROR HANDLING
// ======================================

function getErrorMessage(error) {

  switch (error.code) {

    case "auth/email-already-in-use":
      return "This email already has an account. Please log in.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password must contain at least 6 characters.";

    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password.";

    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";

    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup.";

    case "auth/account-exists-with-different-credential":
      return "An account already exists with this email using another sign-in method.";

    case "auth/unauthorized-domain":
      return "This domain is not authorized in Firebase Authentication.";

    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";

    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";

    default:
      return error.message || "Something went wrong. Please try again.";
  }
}


// ======================================
// BUTTON LOADING
// ======================================

function setLoading(loading, button, normalText) {

  button.disabled = loading;

  button.textContent = loading
    ? "PLEASE WAIT..."
    : normalText;
}


// ======================================
// EMAIL SIGNUP AND LOGIN
// ======================================

authForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  clearMessage();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const name = nameInput.value.trim();

  if (!email || !password) {
    showMessage("Please complete all required fields.");
    return;
  }

  if (isSignup && !name) {
    showMessage("Please enter your name.");
    return;
  }

  const normalText = isSignup
    ? "CREATE ACCOUNT ↗"
    : "LOG IN ↗";

  setLoading(true, submitBtn, normalText);

  try {

    await setPersistence(auth, browserLocalPersistence);

    if (isSignup) {

      // CREATE NEW ACCOUNT

      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      // SAVE USER DISPLAY NAME

      await updateProfile(userCredential.user, {
        displayName: name
      });

      showMessage(
        "Account created successfully! Redirecting...",
        "success"
      );

    } else {

      // LOGIN EXISTING ACCOUNT

      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      showMessage(
        "Login successful! Redirecting...",
        "success"
      );
    }

    // REDIRECT AFTER SUCCESS

    setTimeout(() => {
      window.location.replace(REDIRECT_URL);
    }, 1000);

  } catch (error) {

    console.error("Authentication error:", error);

    showMessage(getErrorMessage(error));

    setLoading(false, submitBtn, normalText);
  }

});


// ======================================
// GOOGLE SIGNUP / LOGIN
// ======================================

googleBtn.addEventListener("click", async () => {

  clearMessage();

  googleBtn.disabled = true;
  googleBtn.textContent = "CONNECTING TO GOOGLE...";

  try {

    await setPersistence(auth, browserLocalPersistence);

    // GOOGLE POPUP AUTHENTICATION

    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    const user = result.user;

    console.log("Google authentication successful:", user.uid);

    showMessage(
      "Google sign-in successful! Welcome to OLD SOUL.",
      "success"
    );

    // REDIRECT AFTER SUCCESSFUL GOOGLE AUTHENTICATION

    setTimeout(() => {
      window.location.replace(REDIRECT_URL);
    }, 1000);

  } catch (error) {

    console.error("Google authentication error:", error);

    showMessage(getErrorMessage(error));

    googleBtn.disabled = false;
    googleBtn.innerHTML = `
      CONTINUE WITH GOOGLE
    `;
  }

});
