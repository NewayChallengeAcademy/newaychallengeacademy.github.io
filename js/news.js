(() => {
  const viewer = document.querySelector("#news-photo-dialog");
  if (!viewer) return;
  const gallery = [...document.querySelectorAll(".news-gallery [data-photo] img")];
  const image = viewer.querySelector("img");
  const caption = viewer.querySelector("#news-photo-caption");
  let current = 0,
    photos = gallery;
  image.referrerPolicy = "no-referrer";
  window.showNewsAlbum = (urls, date) => {
    photos = urls.map((src) => ({ src, alt: "Neway · " + date }));
    display(0);
    viewer.showModal();
  };

  function display(index) {
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    image.src = photo.dataset?.full || photo.src;
    image.alt = photo.alt;
    caption.textContent = photo.alt + " · " + (current + 1) + " of " + photos.length;
  }

  gallery.forEach((photo, index) => {
    photo.closest("button").addEventListener("click", () => {
      photos = gallery;
      display(index);
      viewer.showModal();
    });
  });
  viewer.querySelectorAll("[data-step]").forEach((button) => {
    button.onclick = () => display(current + Number(button.dataset.step));
  });
  viewer.onkeydown = (event) => {
    if (event.key === "ArrowLeft") display(current - 1);
    if (event.key === "ArrowRight") display(current + 1);
  };
  viewer.querySelector(".close").onclick = () => viewer.close();
  viewer.onclick = (event) => {
    if (event.target === viewer) viewer.close();
  };
})();
