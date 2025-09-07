// Select elements
const themeToggle = document.querySelector(".theme-toggle");
const promptForm = document.querySelector(".prompt-form");
const promptInput = document.querySelector(".prompt-input");
const promptBtn = document.querySelector(".prompt-btn");
const modelSelect = document.getElementById("model-select");
const countSelect = document.getElementById("count-select");
const ratioSelect = document.getElementById("ratio-select");
const gridGallery = document.querySelector(".gallery-grid");

// Replace with your Hugging Face API key
const API_KEY = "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"; 

// Example prompts
const examplePrompts = [
  "A magic forest with glowing plants and fairy homes among giant mushrooms",
  "An old steampunk airship floating through golden clouds at sunset",
  "A future Mars colony with glass domes and gardens against red mountains",
  "A dragon sleeping on gold coins in a crystal cave",
];

// Set theme from saved preference or system default
(() => {
  const savedTheme = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = savedTheme === "dark" || (!savedTheme && prefersDark);
  document.body.classList.toggle("dark-theme", isDark);
  themeToggle.querySelector("i").className = isDark
    ? "fa-solid fa-sun"
    : "fa-solid fa-moon";
})();

// Toggle theme manually
const toggleTheme = () => {
  const isDark = document.body.classList.toggle("dark-theme");
  localStorage.setItem("theme", isDark ? "dark" : "light");
  themeToggle.querySelector("i").className = isDark
    ? "fa-solid fa-sun"
    : "fa-solid fa-moon";
};

// Get dimensions from aspect ratio
const getImageDimensions = (aspectRatio, baseSize = 512) => {
  const [w, h] = aspectRatio.split(":").map(Number);
  const factor = baseSize / Math.sqrt(w * h);
  let width = Math.floor((w * factor) / 16) * 16;
  let height = Math.floor((h * factor) / 16) * 16;
  return { width, height };
};

// Update image card
const updateImageCard = (index, imgUrl) => {
  const imgCard = document.getElementById(`img-card-${index}`);
  if (!imgCard) return;
  imgCard.classList.remove("loading");
  imgCard.innerHTML = `
    <img src="${imgUrl}" class="result-img" />
    <div class="img-overlay">
      <a href="${imgUrl}" class="img-download-btn" download="ai-image-${Date.now()}.png">
        <i class="fa-solid fa-download"></i>
      </a>
    </div>
  `;
};

// Generate images via Hugging Face
const generateImages = async (model, count, ratio, prompt) => {
  const API_URL = `https://api-inference.huggingface.co/models/${model}`;
  const { width, height } = getImageDimensions(ratio);

  try {
    for (let i = 0; i < count; i++) {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${API_KEY}`, // ✅ fixed
          "Content-Type": "application/json",
          Accept: "image/png", // ✅ added
        },
        body: JSON.stringify({
          inputs: prompt,
          options: { wait_for_model: true },
          parameters: { width, height },
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        console.error("Generation error:", err);
        alert("Error: " + (err.error || "Image generation failed"));
        return;
      }

      const blob = await response.blob();
      const imgUrl = URL.createObjectURL(blob);
      updateImageCard(i, imgUrl);
    }
  } catch (err) {
    console.error("Error:", err);
    alert("Something went wrong! Check console for details.");
  }
};

// Create image placeholders
const createImageCards = (count, ratio) => {
  gridGallery.innerHTML = "";
  const { width, height } = getImageDimensions(ratio, 256);
  for (let i = 0; i < count; i++) {
    const imgCard = document.createElement("div");
    imgCard.className = "img-card loading";
    imgCard.id = `img-card-${i}`;
    imgCard.style.width = `${width}px`;
    imgCard.style.height = `${height}px`;
    imgCard.innerHTML = `
      <div class="status-container">
        <div class="spinner"></div>
        <div class="status-text">Loading...</div>
      </div>
    `;
    gridGallery.appendChild(imgCard);
  }
};

// Handle form submit
const handleFormSubmit = (e) => {
  e.preventDefault();
  const count = parseInt(countSelect.value, 10) || 1;
  const ratio = ratioSelect.value || "1:1";
  const prompt = promptInput.value.trim();
  const model = modelSelect.value;

  if (!model || !ratio || !prompt) {
    alert("Please fill in all fields");
    return;
  }

  createImageCards(count, ratio);
  generateImages(model, count, ratio, prompt);
};

// Fill random example prompt
promptBtn.addEventListener("click", () => {
  promptInput.value = examplePrompts[Math.floor(Math.random() * examplePrompts.length)];
  promptInput.focus();
});

// Event listeners
promptForm.addEventListener("submit", handleFormSubmit);
themeToggle.addEventListener("click", toggleTheme);
