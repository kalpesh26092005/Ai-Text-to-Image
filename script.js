const themeToggle = document.querySelector(".theme-toggle");
const promptInput = document.querySelector(".prompt-input");
const promptForm = document.querySelector(".prompt-form");
const promptBtn = document.querySelector(".prompt-btn");
const generateBtn = document.querySelector(".generate-btn");
const modelSelect = document.getElementById("model-select");
const countSelect = document.getElementById("count-select");
const ratioSelect = document.getElementById("ratio-select");
const gridGallery = document.querySelector(".gallery-grid");

const API_URL = '/api/generate-image';

const examplePrompts = [
  "A magic forest with glowing plants and fairy homes among giant mushrooms",
  "An old steampunk airship floating through golden clouds at sunset",
  "A future Mars colony with glass domes and gardens against red mountains",
  "A dragon sleeping on gold coins in a crystal cave",
  "An underwater kingdom with merpeople and glowing coral buildings",
  "A floating island with waterfalls pouring into clouds below",
  "A witch's cottage in fall with magic herbs in the garden",
  "A robot painting in a sunny studio with art supplies around it",
  "A magical library with floating glowing books and spiral staircases",
  "A Japanese shrine during cherry blossom season with lanterns and misty mountains",
  "A cosmic beach with glowing sand and an aurora in the night sky",
  "A medieval marketplace with colorful tents and street performers",
  "A cyberpunk city with neon signs and flying cars at night",
  "A peaceful bamboo forest with a hidden ancient temple",
  "A giant turtle carrying a village on its back in the ocean",
];

// Theme set on preferred basis
(() => {
  const savedTheme = localStorage.getItem("theme");
  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDarkTheme = savedTheme === "dark" || (!savedTheme && systemPrefersDark);
  document.body.classList.toggle("dark-theme", isDarkTheme);
  themeToggle.querySelector("i").className = isDarkTheme ? "fa-solid fa-sun" : "fa-solid fa-moon";
})();

// Switch between light and dark themes
const toggleTheme = () => {
  const isDarkTheme = document.body.classList.toggle("dark-theme");
  themeToggle.querySelector("i").className = isDarkTheme ? "fa-solid fa-sun" : "fa-solid fa-moon";
  localStorage.setItem("theme", isDarkTheme ? "dark" : "light");
};

// Download image from data URL
const downloadImage = (dataUrl, filename) => {
  try {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error('Download failed:', error);
    alert('Failed to download image. Please try right-clicking and selecting "Save image as..."');
  }
};

// Update image card with generated image
const updateImageCard = (imgIndex, imgData) => {
  const imgCard = document.getElementById(`img-card-${imgIndex}`);
  if (!imgCard) return;

  imgCard.classList.remove("loading");
  
  const filename = `generated-image-${Date.now()}-${imgIndex}.png`;
  
  // Check if it's a data URL or regular URL
  const isDataUrl = imgData.startsWith('data:image');
  
  imgCard.innerHTML = `
    <img src="${imgData}" class="result-img" alt="Generated Image" />
    <div class="img-overlay">
      <button class="img-download-btn" data-url="${imgData}" data-filename="${filename}">
        <i class="fa-solid fa-download"></i>
      </button>
    </div>
  `;

  const downloadBtn = imgCard.querySelector('.img-download-btn');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      downloadImage(this.dataset.url, this.dataset.filename);
    });
  }
};

// Generate images using the server API
const generateImages = async (imageCount, aspectRatio, promptText, model) => {
  generateBtn.setAttribute("disabled", "true");
  generateBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generating...';

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: promptText,
        count: imageCount,
        size: aspectRatio,
        model: model
      })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Generation failed');
    }

    data.images.forEach((imgData, index) => {
      if (index < imageCount) {
        updateImageCard(index + 1, imgData);
      }
    });

  } catch (error) {
    console.error('Error:', error);
    
    for (let i = 1; i <= imageCount; i++) {
      const imgCard = document.getElementById(`img-card-${i}`);
      if (imgCard) {
        imgCard.classList.replace("loading", "error");
        const statusText = imgCard.querySelector(".status-text");
        if (statusText) {
          statusText.textContent = error.message || "Generation failed! Please try again.";
        }
      }
    }
  } finally {
    generateBtn.removeAttribute("disabled");
    generateBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i>Generate';
  }
};

// Create placeholder with spinners
const createImageCards = (imageCount, aspectRatio, promptText, model) => {
  gridGallery.innerHTML = "";

  for (let i = 1; i <= imageCount; i++) {
    gridGallery.innerHTML += `
      <div class="img-card loading" id="img-card-${i}" style="aspect-ratio: ${aspectRatio}">
        <div class="status-container">
          <div class="spinner"></div>
          <i class="fa-solid fa-triangle-exclamation"></i>
          <p class="status-text">Generating...</p>
        </div>
      </div>`;
  }

  generateImages(imageCount, aspectRatio, promptText, model);
};

// Handle form submission
const handleFormSubmit = (e) => {
  e.preventDefault();

  const model = modelSelect.value;
  const imageCount = parseInt(countSelect.value) || 1;
  const aspectRatio = ratioSelect.value || "1/1";
  const promptText = promptInput.value.trim();

  if (!promptText) {
    alert("Please enter a prompt");
    return;
  }

  if (!model) {
    alert("Please select a model");
    return;
  }

  createImageCards(imageCount, aspectRatio, promptText, model);
};

// Random examples
promptBtn.addEventListener("click", () => {
  const prompt = examplePrompts[Math.floor(Math.random() * examplePrompts.length)];
  promptInput.value = prompt;
  promptInput.focus();
});

// Event listeners
promptForm.addEventListener("submit", handleFormSubmit);
themeToggle.addEventListener("click", toggleTheme);