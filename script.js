const dockButtons = document.querySelectorAll(".dock-button");
const dockIndicator = document.querySelector(".dock-indicator");
const mealScreenContainer = document.querySelector("#meal-screens");
const mealScreenTemplate = document.querySelector("#meal-screen-template");
const calendarOpenButton = document.querySelector(".calendar-open-button");
const foodHistoryScreen = document.querySelector("#food-history-screen");
const foodHistoryBackButton = foodHistoryScreen.querySelector(".food-history-back-button");
const foodHistoryContext = document.querySelector("#food-history-context");
const foodHistoryList = document.querySelector("#food-history-list");
const foodHistoryEmptyMessage = document.querySelector(".food-history-empty");
const foodHistoryStatus = document.querySelector("#food-history-status");
const foodHistorySearch = document.querySelector("#food-history-search");
const createMealScreen = document.querySelector("#create-meal-screen");
const createMealForm = document.querySelector("#create-meal-form");
const createMealNameInput = document.querySelector("#create-meal-name");
const createMealSearch = document.querySelector("#create-meal-search");
const createMealIngredients = document.querySelector("#create-meal-ingredients");
const createMealEmptyMessage = document.querySelector(".create-meal-empty");
const createMealTotals = document.querySelector("#create-meal-totals");
const createMealStatus = document.querySelector("#create-meal-status");
const selectedMealIngredients = new Map();
const mealNames = ["Breakfast", "Lunch", "Dinner", "Snack"];
const nutritionMetrics = [
    { id: "calories", label: "Calories", unit: "Cal", defaultGoal: 2000, step: 10 },
    { id: "protein", label: "Protein", unit: "g", defaultGoal: 150, step: 1 },
    { id: "carbs", label: "Carbohydrates", unit: "g", defaultGoal: 250, step: 1 },
    { id: "fat", label: "Fat", unit: "g", defaultGoal: 70, step: 1 },
    { id: "fiber", label: "Fiber", unit: "g", defaultGoal: 30, step: 1 },
    { id: "sugar", label: "Sugar", unit: "g", defaultGoal: 50, step: 1 },
    { id: "sodium", label: "Sodium", unit: "mg", defaultGoal: 2300, step: 10 }
];

mealNames.forEach((mealName) => {
    const mealScreen = mealScreenTemplate.content.firstElementChild.cloneNode(true);
    const mealId = `${mealName.toLowerCase()}-screen`;
    const mealKey = mealName.toLowerCase();
    const foodEntryForm = mealScreen.querySelector(".food-entry-form");
    const foodHistoryOpenButton = mealScreen.querySelector(".food-history-open-button");
    const createMealOpenButton = mealScreen.querySelector(".create-meal-open-button");
    const foodNameField = mealScreen.querySelector(".food-name-field");
    const foodNameInput = foodEntryForm.querySelector('[name="foodName"]');
    const nutrientFields = foodEntryForm.querySelector(".food-entry-nutrients");

    mealScreen.id = mealId;
    mealScreen.dataset.mealId = mealKey;
    mealScreen.querySelector("h1").textContent = `Add ${mealName}`;
    mealScreen.querySelector("p").textContent = `Your ${mealName.toLowerCase()} entries will appear here.`;
    foodNameInput.id = `${mealKey}-food-name`;
    foodNameField.htmlFor = foodNameInput.id;
    foodHistoryOpenButton.addEventListener("click", () => {
        foodHistoryScreen.dataset.mealId = mealKey;
        foodHistoryBackButton.dataset.screen = mealId;
        foodHistoryBackButton.setAttribute("aria-label", `Back to ${mealName}`);
        foodHistoryBackButton.title = `Back to ${mealName}`;
        foodHistoryContext.textContent = `Add a food to ${mealName}.`;
        foodHistorySearch.value = "";
        foodHistoryStatus.textContent = "";
        renderFoodHistory(mealKey);
        showScreen(screens.find((screen) => screen.id === "food-history-screen"));
    });
    createMealOpenButton.addEventListener("click", () => {
        foodHistoryScreen.dataset.mealId = mealKey;
        foodHistoryBackButton.dataset.screen = mealId;
        foodHistoryBackButton.setAttribute("aria-label", `Back to ${mealName}`);
        foodHistoryBackButton.title = `Back to ${mealName}`;
        foodHistoryContext.textContent = `Add a food to ${mealName}.`;
        foodHistorySearch.value = "";
        foodHistoryStatus.textContent = "";
        renderFoodHistory(mealKey);
        createMealForm.reset();
        createMealSearch.value = "";
        createMealStatus.textContent = "";
        selectedMealIngredients.clear();
        renderCreateMealIngredients();
        showScreen(createMealScreen);
    });
    nutritionMetrics.forEach((metric) => {
        const field = document.createElement("div");
        const label = document.createElement("label");
        const input = document.createElement("input");

        field.className = "food-nutrient-field";
        label.htmlFor = `${mealKey}-${metric.id}`;
        label.textContent = metric.id === "calories"
            ? metric.label
            : `${metric.label} (${metric.unit})`;
        input.id = `${mealKey}-${metric.id}`;
        input.name = metric.id;
        input.type = "number";
        input.min = "0";
        input.step = "any";
        input.value = "0";
        input.required = true;
        field.append(label, input);
        nutrientFields.appendChild(field);
    });

    foodEntryForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const foodNameInput = foodEntryForm.querySelector('[name="foodName"]');
        const name = foodNameInput.value.trim();

        if (!name) {
            foodNameInput.setCustomValidity("Enter a food name.");
            foodNameInput.reportValidity();
            foodNameInput.setCustomValidity("");
            return;
        }

        const nutrients = {};
        nutritionMetrics.forEach((metric) => {
            nutrients[metric.id] = Number(foodEntryForm.elements.namedItem(metric.id).value);
        });
        currentFoodLogs.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            mealId: mealKey,
            name,
            nutrients
        });
        saveCurrentFoodLogs();
        foodEntryForm.reset();
        foodEntryForm.querySelectorAll('input[type="number"]').forEach((input) => {
            input.value = "0";
        });
        renderFoodLogs();
        renderFoodHistory(mealKey);
        renderNutritionOverview();
    });

    mealScreenContainer.appendChild(mealScreen);
});

const screens = Array.from(document.querySelectorAll(".screen"));
let activeScreen = screens.find((screen) => !screen.hidden);

function showScreen(nextScreen) {
    if (!nextScreen || nextScreen === activeScreen) {
        return;
    }

    const direction = screens.indexOf(nextScreen) > screens.indexOf(activeScreen)
        ? "screen-enter-from-right"
        : "screen-enter-from-left";

    screens.forEach((screen) => {
        screen.hidden = screen !== nextScreen;
        screen.classList.remove("screen-enter-from-left", "screen-enter-from-right");
    });
    nextScreen.classList.add(direction);
    activeScreen = nextScreen;
    const calendarIsOpen = activeScreen.id === "calendar-screen";
    calendarOpenButton.setAttribute("aria-label", calendarIsOpen ? "Close calendar" : "Open calendar");
    calendarOpenButton.title = calendarIsOpen ? "Close calendar" : "Open calendar";
}

function moveDockIndicator(button) {
    dockIndicator.style.width = `${button.offsetWidth}px`;
    dockIndicator.style.transform = `translateX(${button.offsetLeft}px)`;
}

moveDockIndicator(document.querySelector('.dock-button[aria-current="page"]'));

dockButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const nextScreen = screens.find((screen) => screen.id === button.dataset.screen);
        showScreen(nextScreen);

        dockButtons.forEach((dockButton) => {
            if (dockButton === button) {
                dockButton.setAttribute("aria-current", "page");
            } else {
                dockButton.removeAttribute("aria-current");
            }
        });

        moveDockIndicator(button);
    });
});

document.querySelectorAll(".meal-entry-button, .meal-back-button").forEach((button) => {
    button.addEventListener("click", () => {
        showScreen(screens.find((screen) => screen.id === button.dataset.screen));
    });
});

const calendarBackButton = document.querySelector(".calendar-back-button");
calendarOpenButton.addEventListener("click", () => {
    if (activeScreen.id === "calendar-screen") {
        showScreen(screens.find((screen) => screen.id === calendarBackButton.dataset.screen));
        return;
    }

    const pageName = activeScreen.querySelector("h1").textContent;
    calendarBackButton.dataset.screen = activeScreen.id;
    calendarBackButton.setAttribute("aria-label", `Back to ${pageName}`);
    calendarBackButton.title = `Back to ${pageName}`;
    showScreen(screens.find((screen) => screen.id === "calendar-screen"));
});

const today = new Date();
today.setHours(0, 0, 0, 0);
let selectedDate = new Date(today);
let displayedMonth = new Date(today.getFullYear(), today.getMonth(), 1);
const calendarMonthLabel = document.querySelector("#calendar-month");
const calendarDays = document.querySelector("#calendar-days");
const calendarSelection = document.querySelector("#calendar-selection");
const selectedDateLabels = document.querySelectorAll(".today-label");
const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
const nextMonthButton = document.querySelector('.calendar-month-button[data-month-offset="1"]');

function isSameDate(firstDate, secondDate) {
    return firstDate.getFullYear() === secondDate.getFullYear()
        && firstDate.getMonth() === secondDate.getMonth()
        && firstDate.getDate() === secondDate.getDate();
}

function isFutureDate(date) {
    return date > today;
}

function updateSelectedDateLabel() {
    const label = isSameDate(selectedDate, today)
        ? "Today"
        : selectedDate.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

    selectedDateLabels.forEach((dateLabel) => {
        dateLabel.textContent = label;
    });
}

const usageStoragePrefix = "nutrition-app-used-";
const flamePath = "M12 2c1 4-1 6-3 8 0-2-1-3-2-4-1 3-4 5.5-4 9a9 9 0 0 0 18 0c0-4-3-8-7-12 0 3-1 5-3 6 1-3 1-5 1-7Z";

function createFlameIcon(className) {
    const svgNamespace = "http://www.w3.org/2000/svg";
    const icon = document.createElementNS(svgNamespace, "svg");
    const path = document.createElementNS(svgNamespace, "path");

    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("class", className);
    icon.setAttribute("aria-hidden", "true");
    path.setAttribute("d", flamePath);
    icon.appendChild(path);
    return icon;
}

function getUsageKey(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${usageStoragePrefix}${date.getFullYear()}-${month}-${day}`;
}

const nutritionGoalsStorageKey = "nutrition-app-goals";
const nutritionLogStoragePrefix = "nutrition-app-food-logs-";
const waterLogStoragePrefix = "nutrition-app-water-";
const nutritionMetricsContainer = document.querySelector("#nutrition-metrics");
const nutritionGoalsForm = document.querySelector("#nutrition-goals-form");
const nutritionGoalFields = document.querySelector("#nutrition-goal-fields");
const nutritionGoalsStatus = document.querySelector("#nutrition-goals-status");
let nutritionGoals = loadNutritionGoals();
let currentFoodLogs = loadFoodLogs(selectedDate);
let currentWaterAmount = loadWaterAmount(selectedDate);

function getNutritionLogKey(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${nutritionLogStoragePrefix}${date.getFullYear()}-${month}-${day}`;
}

function getWaterLogKey(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${waterLogStoragePrefix}${date.getFullYear()}-${month}-${day}`;
}

function loadWaterAmount(date) {
    const amount = Number(localStorage.getItem(getWaterLogKey(date)) || 0);
    return Number.isFinite(amount) && amount >= 0 ? amount : 0;
}

function loadNutritionGoals() {
    const savedGoals = JSON.parse(localStorage.getItem(nutritionGoalsStorageKey) || "{}");
    const goals = nutritionMetrics.reduce((goals, metric) => {
        const savedGoal = Number(savedGoals[metric.id]);
        goals[metric.id] = Number.isFinite(savedGoal) && savedGoal > 0
            ? savedGoal
            : metric.defaultGoal;
        return goals;
    }, {});
    const savedWaterGoal = Number(savedGoals.water);
    goals.water = Number.isFinite(savedWaterGoal) && savedWaterGoal > 0
        ? savedWaterGoal
        : 64;
    return goals;
}

function readFoodLogs(storageKey) {
    const savedLogs = JSON.parse(localStorage.getItem(storageKey) || "[]");

    if (!Array.isArray(savedLogs) || !savedLogs.every(isValidFoodLog)) {
        throw new Error("Saved food log data is invalid.");
    }

    return savedLogs;
}

function isValidFoodLog(foodLog) {
    return foodLog
        && typeof foodLog.id === "string"
        && typeof foodLog.mealId === "string"
        && typeof foodLog.name === "string"
        && foodLog.nutrients
        && nutritionMetrics.every((metric) => (
            Number.isFinite(foodLog.nutrients[metric.id])
            && foodLog.nutrients[metric.id] >= 0
        ));
}

const customMealsStorageKey = "nutrition-app-custom-meals";

function loadCustomMeals() {
    const savedMeals = JSON.parse(localStorage.getItem(customMealsStorageKey) || "[]");

    if (!Array.isArray(savedMeals) || !savedMeals.every(isValidFoodLog)) {
        throw new Error("Saved custom meal data is invalid.");
    }

    return savedMeals;
}

function loadFoodLogs(date) {
    return readFoodLogs(getNutritionLogKey(date));
}

function getFoodIdentity(foodLog) {
    return JSON.stringify([
        foodLog.name.trim().toLowerCase(),
        ...nutritionMetrics.map((metric) => foodLog.nutrients[metric.id])
    ]);
}

function loadPreviouslyUsedFoods() {
    const storageKeys = [];
    for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (key && key.startsWith(nutritionLogStoragePrefix)) {
            storageKeys.push(key);
        }
    }

    storageKeys.sort().reverse();
    const uniqueFoods = new Map();
    storageKeys.forEach((key) => {
        readFoodLogs(key).slice().reverse().forEach((foodLog) => {
            const foodIdentity = getFoodIdentity(foodLog);
            if (!uniqueFoods.has(foodIdentity)) {
                uniqueFoods.set(foodIdentity, foodLog);
            }
        });
    });

    loadCustomMeals().slice().reverse().forEach((foodLog) => {
        const foodIdentity = getFoodIdentity(foodLog);
        if (!uniqueFoods.has(foodIdentity)) {
            uniqueFoods.set(foodIdentity, foodLog);
        }
    });

    return Array.from(uniqueFoods.values());
}

function saveCurrentFoodLogs() {
    localStorage.setItem(getNutritionLogKey(selectedDate), JSON.stringify(currentFoodLogs));
}

function removeSavedFood(foodLog) {
    const identity = getFoodIdentity(foodLog);

    for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (!key || !key.startsWith(nutritionLogStoragePrefix)) {
            continue;
        }

        if (key === getNutritionLogKey(selectedDate)) {
            continue;
        }

        const remainingLogs = readFoodLogs(key).filter((log) => getFoodIdentity(log) !== identity);
        localStorage.setItem(key, JSON.stringify(remainingLogs));
    }

    currentFoodLogs = currentFoodLogs.filter((log) => getFoodIdentity(log) !== identity);
    saveCurrentFoodLogs();

    const remainingCustomMeals = loadCustomMeals().filter((meal) => getFoodIdentity(meal) !== identity);
    localStorage.setItem(customMealsStorageKey, JSON.stringify(remainingCustomMeals));
}

function getDailyNutritionTotals() {
    return nutritionMetrics.reduce((totals, metric) => {
        totals[metric.id] = currentFoodLogs.reduce(
            (total, foodLog) => total + foodLog.nutrients[metric.id],
            0
        );
        return totals;
    }, {});
}

function formatNutritionAmount(amount) {
    return Number.isInteger(amount)
        ? amount.toLocaleString()
        : amount.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function renderNutritionOverview() {
    nutritionMetricsContainer.replaceChildren();
    const dailyTotals = getDailyNutritionTotals();

    nutritionMetrics.forEach((metric) => {
        const goal = nutritionGoals[metric.id];
        const amount = dailyTotals[metric.id];
        const metricRow = document.createElement("div");
        const metricHeading = document.createElement("div");
        const label = document.createElement("label");
        const value = document.createElement("output");
        const slider = document.createElement("input");

        metricRow.className = "nutrition-metric";
        metricHeading.className = "nutrition-metric-heading";
        label.htmlFor = `${metric.id}-intake`;
        label.textContent = metric.label;
        value.className = "nutrition-metric-value";
        value.textContent = `${formatNutritionAmount(amount)} / ${formatNutritionAmount(goal)} ${metric.unit}`;
        slider.className = "nutrition-slider";
        slider.id = `${metric.id}-intake`;
        value.htmlFor = slider.id;
        slider.type = "range";
        slider.min = "0";
        slider.max = String(goal);
        slider.step = String(metric.step);
        slider.value = String(Math.min(amount, goal));
        slider.disabled = true;
        slider.style.setProperty("--progress", `${Math.min((amount / goal) * 100, 100)}%`);
        slider.setAttribute("aria-label", `${metric.label} progress`);
        slider.setAttribute(
            "aria-valuetext",
            `${formatNutritionAmount(amount)} of ${formatNutritionAmount(goal)} ${metric.unit}`
        );

        metricHeading.append(label, value);
        metricRow.append(metricHeading, slider);
        nutritionMetricsContainer.appendChild(metricRow);
    });

    const waterGoal = nutritionGoals.water;
    const waterRow = document.createElement("div");
    const waterHeading = document.createElement("div");
    const waterLabel = document.createElement("label");
    const waterValue = document.createElement("output");
    const waterSlider = document.createElement("input");

    waterRow.className = "nutrition-metric";
    waterHeading.className = "nutrition-metric-heading";
    waterLabel.htmlFor = "water-intake";
    waterLabel.textContent = "Water";
    waterValue.className = "nutrition-metric-value";
    waterValue.textContent = `${formatNutritionAmount(currentWaterAmount)} / ${formatNutritionAmount(waterGoal)} oz`;
    waterSlider.className = "nutrition-slider";
    waterSlider.id = "water-intake";
    waterValue.htmlFor = waterSlider.id;
    waterSlider.type = "range";
    waterSlider.min = "0";
    waterSlider.max = String(waterGoal);
    waterSlider.step = "1";
    waterSlider.value = String(Math.min(currentWaterAmount, waterGoal));
    waterSlider.disabled = true;
    waterSlider.style.setProperty("--progress", `${Math.min((currentWaterAmount / waterGoal) * 100, 100)}%`);
    waterSlider.setAttribute("aria-label", "Water progress");
    waterSlider.setAttribute(
        "aria-valuetext",
        `${formatNutritionAmount(currentWaterAmount)} of ${formatNutritionAmount(waterGoal)} ounces`
    );

    waterHeading.append(waterLabel, waterValue);
    waterRow.append(waterHeading, waterSlider);
    nutritionMetricsContainer.appendChild(waterRow);
}

function renderFoodLogs() {
    document.querySelectorAll(".meal-screen").forEach((mealScreen) => {
        const mealId = mealScreen.dataset.mealId;
        const foodLogList = mealScreen.querySelector(".food-log-list");
        const emptyMessage = mealScreen.querySelector(".food-log-empty");
        const mealFoodLogs = currentFoodLogs.filter((foodLog) => foodLog.mealId === mealId);

        foodLogList.replaceChildren();
        emptyMessage.hidden = mealFoodLogs.length > 0;

        mealFoodLogs.forEach((foodLog) => {
            const listItem = document.createElement("li");
            const details = document.createElement("div");
            const name = document.createElement("strong");
            const summary = document.createElement("p");
            const removeButton = document.createElement("button");

            listItem.className = "food-log-item";
            details.className = "food-log-details";
            name.textContent = foodLog.name;
            summary.textContent = `${formatNutritionAmount(foodLog.nutrients.calories)} Cal, ${formatNutritionAmount(foodLog.nutrients.protein)} g protein`;
            removeButton.className = "food-log-remove";
            removeButton.type = "button";
            removeButton.textContent = "Remove";
            removeButton.setAttribute("aria-label", `Remove ${foodLog.name}`);
            removeButton.addEventListener("click", () => {
                currentFoodLogs = currentFoodLogs.filter((entry) => entry.id !== foodLog.id);
                saveCurrentFoodLogs();
                renderFoodLogs();
                renderFoodHistory(mealId);
                renderNutritionOverview();
            });

            details.append(name, summary);
            listItem.append(details, removeButton);
            foodLogList.appendChild(listItem);
        });
    });
}

function renderFoodHistory(mealId) {
    const allPreviouslyUsedFoods = loadPreviouslyUsedFoods();
    const mealName = mealNames.find((name) => name.toLowerCase() === mealId);
    const searchTerm = foodHistorySearch.value.trim().toLowerCase();
    const previouslyUsedFoods = allPreviouslyUsedFoods.filter((foodLog) => (
        foodLog.name.toLowerCase().includes(searchTerm)
    ));

    if (!mealName) {
        throw new Error("Food history requires a destination meal.");
    }

    foodHistoryScreen.dataset.mealId = mealId;
    foodHistoryContext.textContent = `Add a food to ${mealName}.`;
    foodHistoryList.replaceChildren();
    foodHistoryEmptyMessage.hidden = previouslyUsedFoods.length > 0;
    foodHistoryEmptyMessage.textContent = allPreviouslyUsedFoods.length === 0
        ? "Foods you log will appear here for reuse."
        : "No foods match your search.";

    previouslyUsedFoods.forEach((foodLog) => {
        const listItem = document.createElement("li");
        const details = document.createElement("div");
        const nameRow = document.createElement("div");
        const name = document.createElement("strong");
        const summary = document.createElement("p");
        const addButton = document.createElement("button");
        const menuContainer = document.createElement("div");
        const menuButton = document.createElement("button");
        const menuPopup = document.createElement("div");
        const removeOption = document.createElement("button");

        listItem.className = "food-history-item";
        details.className = "food-history-details";
        nameRow.className = "food-history-name-row";
        menuContainer.className = "food-history-menu";
        name.textContent = foodLog.name;
        summary.textContent = nutritionMetrics.map((metric) => (
            metric.id === "calories"
                ? `${formatNutritionAmount(foodLog.nutrients[metric.id])} Cal`
                : `${metric.label} ${formatNutritionAmount(foodLog.nutrients[metric.id])} ${metric.unit}`
        )).join(", ");
        addButton.className = "food-history-add-button";
        addButton.type = "button";
        addButton.textContent = "+";
        addButton.setAttribute("aria-label", `Add ${foodLog.name} to ${mealName}`);
        addButton.addEventListener("click", () => {
            currentFoodLogs.push({
                id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                mealId,
                name: foodLog.name,
                nutrients: { ...foodLog.nutrients }
            });
            saveCurrentFoodLogs();
            renderFoodLogs();
            renderNutritionOverview();
            foodHistoryStatus.textContent = `${foodLog.name} added to ${mealName}.`;
        });
        menuButton.className = "food-history-menu-button";
        menuButton.type = "button";
        menuButton.textContent = "•••";
        menuButton.setAttribute("aria-label", `Actions for ${foodLog.name}`);
        menuButton.setAttribute("aria-expanded", "false");
        menuPopup.className = "food-history-menu-popup";
        menuPopup.hidden = true;
        removeOption.className = "food-history-remove-option";
        removeOption.type = "button";
        removeOption.textContent = "Remove food";
        removeOption.addEventListener("click", () => {
            removeSavedFood(foodLog);
            renderFoodLogs();
            renderNutritionOverview();
            renderCreateMealIngredients();
            renderFoodHistory(mealId);
            foodHistoryStatus.textContent = `${foodLog.name} removed from saved foods.`;
        });
        menuButton.addEventListener("click", (event) => {
            event.stopPropagation();
            const shouldOpen = menuPopup.hidden;
            document.querySelectorAll(".food-history-menu-popup").forEach((popup) => {
                popup.hidden = true;
            });
            document.querySelectorAll(".food-history-menu-button").forEach((button) => {
                button.setAttribute("aria-expanded", "false");
            });
            menuPopup.hidden = !shouldOpen;
            menuButton.setAttribute("aria-expanded", String(shouldOpen));
        });
        menuPopup.appendChild(removeOption);
        menuContainer.append(menuButton, menuPopup);
        nameRow.append(name, menuContainer);

        details.append(nameRow, summary);
        listItem.append(details, addButton);
        foodHistoryList.appendChild(listItem);
    });
}

document.addEventListener("click", () => {
    document.querySelectorAll(".food-history-menu-popup").forEach((popup) => {
        popup.hidden = true;
    });
    document.querySelectorAll(".food-history-menu-button").forEach((button) => {
        button.setAttribute("aria-expanded", "false");
    });
});

function renderCreateMealIngredients() {
    const allPreviouslyUsedFoods = loadPreviouslyUsedFoods();
    const searchTerm = createMealSearch.value.trim().toLowerCase();
    const matchingFoods = allPreviouslyUsedFoods.filter((foodLog) => (
        foodLog.name.toLowerCase().includes(searchTerm)
    ));

    createMealIngredients.replaceChildren();
    createMealEmptyMessage.hidden = matchingFoods.length > 0;
    createMealEmptyMessage.textContent = allPreviouslyUsedFoods.length === 0
        ? "Foods you log will appear here for reuse."
        : "No foods match your search.";

    matchingFoods.forEach((foodLog) => {
        const listItem = document.createElement("li");
        const itemContent = document.createElement("div");
        const details = document.createElement("span");
        const name = document.createElement("strong");
        const summary = document.createElement("span");
        const quantityField = document.createElement("label");
        const quantityLabel = document.createElement("span");
        const quantityInput = document.createElement("input");
        const identity = getFoodIdentity(foodLog);
        const selectedIngredient = selectedMealIngredients.get(identity);

        listItem.className = "create-meal-ingredient";
        itemContent.className = "create-meal-ingredient-content";
        quantityField.className = "create-meal-quantity";
        quantityLabel.textContent = "Quantity";
        quantityInput.type = "number";
        quantityInput.min = "0";
        quantityInput.step = "any";
        quantityInput.value = selectedIngredient ? String(selectedIngredient.quantity) : "0";
        quantityInput.setAttribute("aria-label", `Quantity of ${foodLog.name}`);
        name.textContent = foodLog.name;
        summary.textContent = nutritionMetrics.map((metric) => (
            metric.id === "calories"
                ? `${formatNutritionAmount(foodLog.nutrients[metric.id])} Cal`
                : `${metric.label} ${formatNutritionAmount(foodLog.nutrients[metric.id])} ${metric.unit}`
        )).join(", ");
        details.className = "create-meal-ingredient-details";
        summary.className = "create-meal-ingredient-summary";
        details.append(name, summary);
        quantityField.append(quantityLabel, quantityInput);
        itemContent.append(details, quantityField);
        listItem.appendChild(itemContent);
        quantityInput.addEventListener("input", () => {
            const quantity = Number(quantityInput.value);
            createMealStatus.textContent = "";
            if (Number.isFinite(quantity) && quantity > 0) {
                selectedMealIngredients.set(identity, { foodLog, quantity });
            } else {
                selectedMealIngredients.delete(identity);
            }
            renderCreateMealTotals();
        });
        createMealIngredients.appendChild(listItem);
    });

    renderCreateMealTotals();
}

function renderCreateMealTotals() {
    const ingredients = Array.from(selectedMealIngredients.values());
    const totals = nutritionMetrics.reduce((nutritionTotals, metric) => {
        nutritionTotals[metric.id] = ingredients.reduce(
            (total, ingredient) => (
                total + ingredient.foodLog.nutrients[metric.id] * ingredient.quantity
            ),
            0
        );
        return nutritionTotals;
    }, {});

    createMealTotals.replaceChildren();
    nutritionMetrics.forEach((metric) => {
        const row = document.createElement("div");
        const label = document.createElement("span");
        const value = document.createElement("output");

        row.className = "create-meal-total";
        label.textContent = metric.label;
        value.textContent = `${formatNutritionAmount(totals[metric.id])} ${metric.unit}`;
        row.append(label, value);
        createMealTotals.appendChild(row);
    });
}

foodHistorySearch.addEventListener("input", () => {
    renderFoodHistory(foodHistoryScreen.dataset.mealId);
});

createMealSearch.addEventListener("input", renderCreateMealIngredients);

createMealForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = createMealNameInput.value.trim();

    if (!name) {
        createMealNameInput.setCustomValidity("Enter a meal name.");
        createMealNameInput.reportValidity();
        createMealNameInput.setCustomValidity("");
        return;
    }

    const ingredients = Array.from(selectedMealIngredients.values());
    if (ingredients.length === 0) {
        createMealStatus.textContent = "Enter a quantity for at least one saved food.";
        return;
    }

    const mealId = foodHistoryScreen.dataset.mealId;
    if (!mealNames.some((mealName) => mealName.toLowerCase() === mealId)) {
        throw new Error("Creating a meal requires a destination meal.");
    }

    const nutrients = nutritionMetrics.reduce((totals, metric) => {
        totals[metric.id] = ingredients.reduce(
            (total, ingredient) => (
                total + ingredient.foodLog.nutrients[metric.id] * ingredient.quantity
            ),
            0
        );
        return totals;
    }, {});
    const customMeals = loadCustomMeals();
    customMeals.push({
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        mealId: "custom",
        name,
        nutrients
    });
    localStorage.setItem(customMealsStorageKey, JSON.stringify(customMeals));

    selectedMealIngredients.clear();
    createMealForm.reset();
    createMealSearch.value = "";
    createMealStatus.textContent = "";
    foodHistorySearch.value = "";
    renderFoodHistory(mealId);
    foodHistoryStatus.textContent = `${name} created and added to Saved foods.`;
    showScreen(foodHistoryScreen);
});

function renderNutritionGoals() {
    nutritionGoalFields.replaceChildren();

    nutritionMetrics.forEach((metric) => {
        const field = document.createElement("div");
        const label = document.createElement("label");
        const input = document.createElement("input");
        const unit = document.createElement("span");

        field.className = "nutrition-goal-field";
        label.htmlFor = `${metric.id}-goal`;
        label.textContent = metric.label;
        input.id = `${metric.id}-goal`;
        input.name = metric.id;
        input.type = "number";
        input.min = "1";
        input.step = "1";
        input.value = String(nutritionGoals[metric.id]);
        input.required = true;
        unit.textContent = metric.id === "calories" ? "" : metric.unit;
        field.append(label, input, unit);
        nutritionGoalFields.appendChild(field);
    });

    const waterField = document.createElement("div");
    const waterLabel = document.createElement("label");
    const waterInput = document.createElement("input");
    const waterUnit = document.createElement("span");
    waterField.className = "nutrition-goal-field";
    waterLabel.htmlFor = "water-goal";
    waterLabel.textContent = "Water";
    waterInput.id = "water-goal";
    waterInput.name = "water";
    waterInput.type = "number";
    waterInput.min = "1";
    waterInput.step = "1";
    waterInput.value = String(nutritionGoals.water);
    waterInput.required = true;
    waterUnit.textContent = "oz";
    waterField.append(waterLabel, waterInput, waterUnit);
    nutritionGoalFields.appendChild(waterField);
}

nutritionGoalsForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const updatedGoals = {};
    nutritionMetrics.forEach((metric) => {
        updatedGoals[metric.id] = Number(nutritionGoalFields.querySelector(`#${metric.id}-goal`).value);
    });
    updatedGoals.water = Number(nutritionGoalFields.querySelector("#water-goal").value);

    nutritionGoals = updatedGoals;
    localStorage.setItem(nutritionGoalsStorageKey, JSON.stringify(nutritionGoals));
    renderNutritionOverview();
    nutritionGoalsStatus.textContent = "Goals saved.";
});

document.querySelector("#settings-open-button").addEventListener("click", () => {
    renderNutritionGoals();
    nutritionGoalsStatus.textContent = "";
    showScreen(screens.find((screen) => screen.id === "settings-screen"));
});

const waterLogToggle = document.querySelector("#water-log-toggle");
const waterLogControl = document.querySelector("#water-log-control");
const waterLogAmount = document.querySelector("#water-log-amount");
const waterLogOutput = document.querySelector("#water-log-output");
const waterLogSubmit = document.querySelector("#water-log-submit");

waterLogToggle.addEventListener("click", () => {
    const shouldOpen = waterLogControl.hidden;
    waterLogControl.hidden = !shouldOpen;
    waterLogToggle.setAttribute("aria-expanded", String(shouldOpen));
});

waterLogAmount.addEventListener("input", () => {
    const amount = Number(waterLogAmount.value);
    waterLogOutput.textContent = `${amount} oz`;
    waterLogSubmit.textContent = `Add ${amount} oz`;
});

waterLogSubmit.addEventListener("click", () => {
    currentWaterAmount += Number(waterLogAmount.value);
    localStorage.setItem(getWaterLogKey(selectedDate), String(currentWaterAmount));
    renderNutritionOverview();
    waterLogSubmit.textContent = "Water logged";
    window.setTimeout(() => {
        waterLogSubmit.textContent = `Add ${waterLogAmount.value} oz`;
    }, 900);
});

const isNewStreakDay = localStorage.getItem(getUsageKey(today)) !== "1";
localStorage.setItem(getUsageKey(today), "1");
let currentStreak = 0;
const streakDate = new Date(today);
while (localStorage.getItem(getUsageKey(streakDate)) === "1") {
    currentStreak += 1;
    streakDate.setDate(streakDate.getDate() - 1);
}

const streakIndicator = document.querySelector("#streak-indicator");
streakIndicator.classList.toggle("is-lit", currentStreak >= 2);
if (isNewStreakDay) {
    streakIndicator.classList.add("streak-updated");
}
streakIndicator.setAttribute(
    "aria-label",
    `${currentStreak} day${currentStreak === 1 ? "" : "s"} streak`
);
document.querySelector("#streak-count").textContent = String(currentStreak);
document.querySelector("#streak-flame").appendChild(createFlameIcon("streak-icon"));

function renderCalendar() {
    const year = displayedMonth.getFullYear();
    const month = displayedMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const dayCount = new Date(year, month + 1, 0).getDate();

    nextMonthButton.disabled = displayedMonth >= currentMonth;
    calendarMonthLabel.textContent = displayedMonth.toLocaleDateString(undefined, {
        month: "long",
        year: "numeric"
    });
    calendarDays.replaceChildren();

    for (let blank = 0; blank < firstWeekday; blank += 1) {
        const emptyCell = document.createElement("span");
        emptyCell.className = "calendar-empty";
        emptyCell.setAttribute("aria-hidden", "true");
        calendarDays.appendChild(emptyCell);
    }

    for (let day = 1; day <= dayCount; day += 1) {
        const date = new Date(year, month, day);
        const dayButton = document.createElement("button");
        dayButton.type = "button";
        dayButton.className = "calendar-day";
        const dayNumber = document.createElement("span");
        dayNumber.textContent = String(day);
        dayButton.appendChild(dayNumber);
        dayButton.setAttribute("aria-label", date.toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        }));
        dayButton.setAttribute("aria-pressed", String(isSameDate(date, selectedDate)));
        dayButton.disabled = isFutureDate(date);

        if (isSameDate(date, selectedDate)) {
            dayButton.classList.add("is-selected");
        }
        if (isSameDate(date, today)) {
            dayButton.classList.add("is-today");
        }
        if (localStorage.getItem(getUsageKey(date)) === "1") {
            const usageIcon = createFlameIcon("calendar-streak-icon");
            if (currentStreak >= 2) {
                usageIcon.classList.add("is-lit");
            }
            dayButton.appendChild(usageIcon);
        }

        dayButton.addEventListener("click", () => {
            if (isFutureDate(date)) {
                return;
            }

            selectedDate = date;
            currentFoodLogs = loadFoodLogs(selectedDate);
            currentWaterAmount = loadWaterAmount(selectedDate);
            renderFoodLogs();
            renderNutritionOverview();
            updateSelectedDateLabel();
            calendarSelection.textContent = `Selected: ${selectedDate.toLocaleDateString(undefined, {
                month: "long",
                day: "numeric",
                year: "numeric"
            })}`;
            renderCalendar();
        });
        calendarDays.appendChild(dayButton);
    }
}

document.querySelectorAll(".calendar-month-button").forEach((button) => {
    button.addEventListener("click", () => {
        displayedMonth = new Date(
            displayedMonth.getFullYear(),
            displayedMonth.getMonth() + Number(button.dataset.monthOffset),
            1
        );
        renderCalendar();
    });
});

updateSelectedDateLabel();
renderFoodLogs();
renderNutritionOverview();
renderCalendar();

screens.forEach((screen) => {
    screen.addEventListener("animationend", () => {
        screen.classList.remove("screen-enter-from-left", "screen-enter-from-right");
    });
});

window.addEventListener("resize", () => {
    const activeButton = document.querySelector('.dock-button[aria-current="page"]');
    moveDockIndicator(activeButton);
});