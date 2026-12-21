
// Welcome Popup
const welcomePopup = document.getElementById("welcomePopup");
const closePopup = document.getElementById("closePopup");

closePopup.addEventListener("click", () => {
    welcomePopup.style.display = "none";
});


// Clickable Flower Gallery
const flowerGalleries = document.querySelectorAll(".flower-gallery");

flowerGalleries.forEach((gallery) => {

    const mainImage = gallery.querySelector(".main-flower-image");
    const thumbnails = gallery.querySelectorAll(".photo-thumbnail");

    thumbnails.forEach((thumbnail) => {

        thumbnail.addEventListener("click", () => {

            mainImage.src = thumbnail.dataset.image;
            mainImage.alt = thumbnail.dataset.alt;

            thumbnails.forEach((button) => {
                button.classList.remove("active");
                button.setAttribute("aria-pressed", "false");
            });

            thumbnail.classList.add("active");
            thumbnail.setAttribute("aria-pressed", "true");

        });

    });

});
