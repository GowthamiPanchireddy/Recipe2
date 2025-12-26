const container = document.getElementById("recipeContainer");
const favoritesContainer = document.getElementById("favoritesContainer");
const search = document.getElementById("search");
const categoryFilter = document.getElementById("categoryFilter");
const darkModeToggle = document.getElementById("darkModeToggle");

const modal = document.getElementById("recipeModal");
const closeBtn = document.querySelector(".close");
const favoriteBtn = document.getElementById("favoriteBtn");

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let currentRecipe = null;

// Dark Mode
darkModeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

// Categories
async function getCategories() {
  const res = await fetch("https://www.themealdb.com/api/json/v1/1/list.php?c=list");
  const data = await res.json();

  data.meals.forEach(cat => {
    const option = document.createElement("option");
    option.value = cat.strCategory;
    option.textContent = cat.strCategory;
    categoryFilter.appendChild(option);
  });
}

// Recipes
async function getRecipes(query = "", category = "") {
  let url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`;
  if (category) {
    url = `https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`;
  }
  const res = await fetch(url);
  const data = await res.json();
  displayRecipes(data.meals);
}

// SAFE DOM creation (NO innerHTML)
function displayRecipes(meals) {
  container.innerHTML = "";
  if (!meals) return;

  meals.forEach(meal => {
    const card = document.createElement("div");
    card.className = "recipe-card";

    const img = document.createElement("img");
    img.src = meal.strMealThumb;
    img.alt = meal.strMeal;

    const title = document.createElement("h3");
    title.textContent = meal.strMeal;

    card.appendChild(img);
    card.appendChild(title);
    card.onclick = () => showRecipe(meal);

    container.appendChild(card);
  });
}

// Modal
async function showRecipe(meal) {
  currentRecipe = meal;

  if (!meal.strInstructions) {
    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${meal.idMeal}`
    );
    const data = await res.json();
    meal = data.meals[0];
  }

  document.getElementById("modalTitle").textContent = meal.strMeal;
  document.getElementById("modalImg").src = meal.strMealThumb;
  document.getElementById("instructions").textContent = meal.strInstructions;

  const ingredients = document.getElementById("ingredients");
  ingredients.innerHTML = "";

  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ing) {
      const li = document.createElement("li");
      li.textContent = `${measure} ${ing}`;
      ingredients.appendChild(li);
    }
  }

  if (meal.strYoutube) {
    const videoId = meal.strYoutube.split("v=")[1];
    document.getElementById("video").src =
      `https://www.youtube.com/embed/${videoId}`;
  }

  modal.style.display = "block";
}

closeBtn.onclick = () => {
  modal.style.display = "none";
  document.getElementById("video").src = "";
};

// Favorites
favoriteBtn.onclick = () => {
  if (!favorites.find(f => f.idMeal === currentRecipe.idMeal)) {
    favorites.push(currentRecipe);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    displayFavorites();
  }
};

function displayFavorites() {
  favoritesContainer.innerHTML = "";
  favorites.forEach(meal => {
    const card = document.createElement("div");
    card.className = "recipe-card";

    const img = document.createElement("img");
    img.src = meal.strMealThumb;

    const title = document.createElement("h3");
    title.textContent = meal.strMeal;

    card.append(img, title);
    card.onclick = () => showRecipe(meal);

    favoritesContainer.appendChild(card);
  });
}

// Events
search.addEventListener("input", () =>
  getRecipes(search.value, categoryFilter.value)
);
categoryFilter.addEventListener("change", () =>
  getRecipes(search.value, categoryFilter.value)
);

// Init
getCategories();
getRecipes();
displayFavorites();
