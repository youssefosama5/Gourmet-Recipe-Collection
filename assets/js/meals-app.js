// ============================================
// Simple Meal Recipe App
// ============================================

// https://www.themealdb.com/api/json/v1/1/search.php?f=a
// https://www.themealdb.com/api/json/v1/1/list.php?a=list
// https://www.themealdb.com/api/json/v1/1/lookup.php?i=52772

// API Configuration
const API_URL = "https://www.themealdb.com/api/json/v1/1/";
let allMeals = [];
const MEALS_PER_PAGE = 6;
let currentChunkIndex = 0;

// ============================================
// Function 1: Load All Meals on Page Load
// ============================================
/**
 * Load all meals when page loads
 * Uses Fetch API with Promises
 * Only loads meals starting with letter 'a'
 */

function loadAllMeals() {
  allMeals = [];
  fetch(`${API_URL}/search.php?f=a`)
    .then((response) => response.json())
    .then((data) => {
      // console.log(data.meals)
      const meals = data.meals || [];
      allMeals = meals;

      //  displayMeals(allMeals);
      displayMealsChunk();
    })
    .catch((error) => {
      console.error("Error loading meals:", error);
     alert("Failed to load meals. Please refresh the page.");
    })
    .finally(() => {
        document.getElementById("loaderScreen").classList.add("d-none")
    });
}

// ============================================
// Function 2: Display Meals
// ============================================
/**
 * Display meals in the container
 * DOM Manipulation
 * @param {Array} meals - Array of meal objects
 */

function displayMeals(meals, appendData = false) {
  // console.log("hello displayMeals: ", meals)

  let container = document.getElementById("mealsContainer");
  if (!appendData) {
    container.innerHTML = "";
  }

  if (meals.length === 0 && !appendData) {
    container.innerHTML = `
    <div class="col-12"><h3 class="text-center">No meals found.</h3></div>
    `;
    return;
  }

  meals.forEach((meal) => {
    const col = document.createElement("div");
    col.className = "col-md-4 col-sm-6 mb-4";

    col.innerHTML = `
    <div class="card h-100 shadow-sm">
        <img src="${meal.strMealThumb}"
            alt="${meal.strMeal}" class="card-img-top" style="height: 250px; object-fit: cover;">
        <div class="card-body">
            <h5 class="card-title">${meal.strMeal}</h5>
            <p class="card-text text-muted">${meal.strCategory || "N/A"}</p>
            <button class="btn btn-primary"  onclick="showMealDetails(${meal.idMeal})">
                View Details
            </button>
        </div>
    </div>
    `;
    container.appendChild(col);
  });
}

// ============================================
// Function 3: Display Meals Chunk (6 meals)
// ============================================

/**
 * Display meals in chunks of 6
 */

function displayMealsChunk() {
  const startIndex = currentChunkIndex * MEALS_PER_PAGE; // 0 * 6 = 0
  const endIndex = startIndex + MEALS_PER_PAGE; // 0 +6 = 6

  const chunk = allMeals.slice(startIndex, endIndex);

  if (chunk.length === 0) {
    document.getElementById("loadMoreBtn").classList.add("d-none");
    return;
  }

  displayMeals(chunk, currentChunkIndex > 0);

  if (endIndex >= allMeals.length) {
    document.getElementById("loadMoreBtn").classList.add("d-none");
  } else {
    document.getElementById("loadMoreBtn").classList.remove("d-none");
  }
}

// ============================================
// Function 4: Search Meals
// ============================================

/**
 * Search for meals by name
 * @param {string} searchTerm - The meal name to search for
 */
function searchMeals(searchTerm) {
  //   console.log("searchTerm", searchTerm)

  let cleanedSearchTerm = sanitizeData(searchTerm);
  if (!cleanedSearchTerm) {
    currentChunkIndex = 0;
    displayMealsChunk();
    document.getElementById("loadMoreBtn").style.display = "block";
    return;
  }

  //search.php?s=Arrabiata

  fetch(`${API_URL}/search.php?s=${encodeURIComponent(cleanedSearchTerm)}`)
    .then((response) => response.json())
    .then((data) => {
      const meals = data.meals || [];
      allMeals = meals;
      currentChunkIndex = 0;
      displayMealsChunk();
    })
    .catch((error) => {
      console.error("Error loading meals:", error);
    })
    .finally(() => {
     document.getElementById("loaderScreen").classList.add("d-none")
    });
}

// ============================================
// Function 5: Load More Meals
// ============================================

/**
 * Load more meals from array chunks (6 by 6)
 * Simple function for beginners
 */

function loadMoreMeals() {
  const loadMoreBtn = document.getElementById("loadMoreBtn");

  if (loadMoreBtn) {
    loadMoreBtn.disabled = true;
    loadMoreBtn.innerText = "Loading...";
  }

  setTimeout(() => {
    currentChunkIndex++;
    displayMealsChunk();
    loadMoreBtn.disabled = false;
    loadMoreBtn.innerText = "Load More Recipes";
  }, 300);
}

// ============================================
// Function 6: Show Meal Details
// ============================================

/**
 * Show meal details page
 * Navigates to details page
 * @param {string} mealId - The meal ID
 *
 * https://www.themealdb.com/api/json/v1/1/lookup.php?i=52772
 */

function showMealDetails(mealId) {
  console.log("meal id is: ", mealId);

  fetch(`${API_URL}/lookup.php?i=${mealId}`)
    .then((response) => response.json())
    .then((data) => {
      const meal = data.meals[0];

      displayMealDetails(meal);

      document.getElementById("mainContent").classList.add("d-none");
      document.getElementById("mealDetailsPage").classList.remove("d-none");
    })
    .catch((error) => {
      console.error("Error loading meal details:", error);
    });
}
// ==========================================
// ==========================================
function displayMealDetails(meal) {

  const container = document.getElementById("mealDetailsContent");

  container.innerHTML = `

<div class="row g-4">

<div class="col-md-5">
<img src="${meal.strMealThumb}" class="img-fluid">
</div>

<div class="col-md-7">
<h2>${meal.strMeal}</h2>

<p><strong>Category:</strong> ${meal.strCategory}</p>
<p><strong>Area:</strong> ${meal.strArea}</p>

</div>

</div>

<h3>Ingredients</h3>

<ul class="list-group">

<li class="list-group-item">${meal.strIngredient1} - ${meal.strMeasure1}</li>
<li class="list-group-item">${meal.strIngredient2} - ${meal.strMeasure2}</li>
<li class="list-group-item">${meal.strIngredient3} - ${meal.strMeasure3}</li>
<li class="list-group-item">${meal.strIngredient4} - ${meal.strMeasure4}</li>
<li class="list-group-item">${meal.strIngredient5} - ${meal.strMeasure5}</li>

</ul>

<h3>Instructions</h3>

<p>${meal.strInstructions}</p>

${
  meal.strYoutube
    ? `<a href="${meal.strYoutube}" target="_blank" class="btn btn-primary mt-3">
        Watch on YouTube
       </a>`
    : ""
}

`;
}
// ============================================
// Function 7:sanitizeData to validate the input data
// ============================================

function sanitizeData(input) {
  return input.trim().replace(/[<>]/g, "");
}

// ============================================
// Function 8: Toggle Dark Mode
// ============================================

/**
 * Toggle dark mode and save to localStorage
 * BOM - localStorage usage
 */
function toggleDarkMode() {
  const body = document.body;
  const isDark = body.classList.toggle("dark-mode");
  // console.log("isDark", isDark)
  localStorage.setItem("darkMode", isDark);

  //update icon
  const icon = document.getElementById("darkModeIcon");
  icon.className = isDark ? "fas fa-sun" : "fas fa-moon";
}

/**
 * Load dark mode preference from localStorage
 */
function loadDarkMode() {
  const savedMode = localStorage.getItem("darkMode");
  if (savedMode === "true") {
    document.body.classList.add("dark-mode");
    document.getElementById("darkModeIcon").classList = "fas fa-sun"
  }
}

window.addEventListener("DOMContentLoaded", function () {
  loadAllMeals();
  loadDarkMode();
  loadAreas();
  /*------------------------ */
  let searchForm = document.getElementById("searchForm");
  searchForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const searchTerm = document.getElementById("searchInput").value;
    searchMeals(searchTerm);
  });
  /*------------------------ */
  document
    .getElementById("darkModeToggle")
    .addEventListener("click", toggleDarkMode);

  /*------------------------ */
  document
.getElementById("backButton")
.addEventListener("click", function(){

document.getElementById("mealDetailsPage").classList.add("d-none");

document.getElementById("mainContent").classList.remove("d-none");

});
/*----------------------*/
document
.getElementById("areaFilter")
.addEventListener("change", function(){

  const selectedArea = this.value;

  filterByArea(selectedArea);

});
});

//=======================================
// Regions function  
//=======================================
function loadAreas() {

  fetch(`${API_URL}/list.php?a=list`)
    .then((response) => response.json())
    .then((data) => {

      const areas = data.meals || [];
      const select = document.getElementById("areaFilter");

      areas.forEach((area) => {

        const option = document.createElement("option");

        option.value = area.strArea;
        option.textContent = area.strArea;

        select.appendChild(option);

      });

    })
    .catch((error) => {
      console.error("Error loading areas:", error);
    });

}
//========================
//========================
function filterByArea(area) {

  if (!area) {
    loadAllMeals();
    return;
  }

  fetch(`${API_URL}/filter.php?a=${encodeURIComponent(area)}`)
    .then((response) => response.json())
    .then((data) => {

      const meals = data.meals || [];

      allMeals = meals;
      currentChunkIndex = 0;

      displayMealsChunk();

    })
    .catch((error) => {
      console.error("Error filtering meals:", error);
    });

}