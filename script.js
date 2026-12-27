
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

const REDIRECT_URL =
  "https://sites.google.com/view/jushwatahil/home";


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
// ELEMENTS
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
// AUTH MODE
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
// MESSAGE SYSTEM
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
      return "Email already registered. Please log in.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Password must contain at least 6 characters.";

    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password.";

    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";

    case "auth/popup-blocked":
      return "Google popup was blocked by your browser.";

    case "auth/unauthorized-domain":
      return "Unauthorized domain. Add your website domain in Firebase settings.";

    case "auth/account-exists-with-different-credential":
      return "This email already uses another sign-in method.";

    case "auth/network-request-failed":
      return "Network error. Check your internet connection.";

    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";

    default:
      return error.message || "Authentication failed. Please try again.";
  }
}


// ======================================
// LOADING STATE
// ======================================

function setLoading(loading) {

  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  if (loading) {
    submitBtn.textContent = "PLEASE WAIT...";
    googleBtn.textContent = "CONNECTING...";
  } else {
    submitBtn.textContent = isSignup
      ? "CREATE ACCOUNT ↗"
      : "LOG IN ↗";

    googleBtn.innerHTML = `
      <svg class="google-icon" viewBox="0 0 48 48">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.77 7.18l7.73 6C44.41 37.93 46.98 31.71 46.98 24.55z"/>
        <path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78z"/>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.17 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
      </svg>
      CONTINUE WITH GOOGLE
    `;
  }
}


// ======================================
// SUCCESSFUL AUTHENTICATION
// ======================================

function redirectAfterSuccess(text) {

  showMessage(text, "success");

  // Animated transition before redirect

  document.body.style.transition = "opacity .6s ease";

  setTimeout(() => {
    document.body.style.opacity = "0";

    setTimeout(() => {
      window.location.replace(REDIRECT_URL);
    }, 600);

  }, 900);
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

  if (isSignup && !name) {
    showMessage("Please enter your name.");
    return;
  }

  if (!email || !password) {
    showMessage("Please complete all required fields.");
    return;
  }

  setLoading(true);

  try {

    await setPersistence(auth, browserLocalPersistence);

    if (isSignup) {

      // CREATE ACCOUNT

      const credential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      // SAVE DISPLAY NAME

      await updateProfile(credential.user, {
        displayName: name
      });

      redirectAfterSuccess(
        "WELCOME TO OLD SOUL! YOUR ACCOUNT IS READY."
      );

    } else {

      // LOGIN ACCOUNT

      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      redirectAfterSuccess(
        "LOGIN SUCCESSFUL! WELCOME BACK."
      );

    }

  } catch (error) {

    console.error("Firebase authentication error:", error);

    showMessage(getErrorMessage(error));

    setLoading(false);
  }

});


// ======================================
// GOOGLE SIGNUP AND LOGIN
// ======================================

googleBtn.addEventListener("click", async () => {

  clearMessage();

  setLoading(true);

  try {

    await setPersistence(auth, browserLocalPersistence);

    // GOOGLE AUTHENTICATION

    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    console.log("Google user:", result.user);

    // SUCCESSFUL GOOGLE SIGNUP OR LOGIN

    redirectAfterSuccess(
      "GOOGLE SIGN-IN SUCCESSFUL! WELCOME TO OLD SOUL."
    );

  } catch (error) {

    console.error("Google sign-in error:", error);

    showMessage(getErrorMessage(error));

    setLoading(false);
  }

});
