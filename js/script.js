
// Welcome Popup
const welcomePopup = document.getElementById("welcomePopup");
const closePopup = document.getElementById("closePopup");

closePopup.addEventListener("click", () => {
    welcomePopup.style.display = "none";
});
