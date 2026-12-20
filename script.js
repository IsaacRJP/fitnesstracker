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

document.querySelectorAll(".meal-entry-button, .meal-back-button, .water-log-toggle").forEach((button) => {
    button.addEventListener("click", () => {
        showScreen(screens.find((screen) => screen.id === button.dataset.screen));
    });
});

document.querySelectorAll(".settings-option-button").forEach((button) => {
    button.addEventListener("click", () => {
        if (button.dataset.screen === "goals-settings-screen") {
            renderNutritionGoals();
            nutritionGoalsStatus.textContent = "";
        }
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
const waterLogEntriesStoragePrefix = "nutrition-app-water-logs-";
const nutritionMetricsContainer = document.querySelector("#nutrition-metrics");
const nutritionGoalsForm = document.querySelector("#nutrition-goals-form");
const nutritionGoalFields = document.querySelector("#nutrition-goal-fields");
const nutritionGoalsStatus = document.querySelector("#nutrition-goals-status");
let nutritionGoals = loadNutritionGoals();
let currentFoodLogs = loadFoodLogs(selectedDate);
let currentWaterLogs = loadWaterLogs(selectedDate);
let currentWaterAmount = getWaterAmount(currentWaterLogs);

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

function getWaterLogEntriesKey(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${waterLogEntriesStoragePrefix}${date.getFullYear()}-${month}-${day}`;
}

function getWaterAmount(logs) {
    return logs.reduce((total, log) => total + log.amount, 0);
}

function loadWaterLogs(date) {
    const storedLogs = localStorage.getItem(getWaterLogEntriesKey(date));
    if (storedLogs !== null) {
        try {
            const logs = JSON.parse(storedLogs);
            return Array.isArray(logs) ? logs.filter((log) => Number.isFinite(log.amount) && log.amount > 0) : [];
        } catch {
            return [];
        }
    }

    const legacyAmount = Number(localStorage.getItem(getWaterLogKey(date)) || 0);
    if (Number.isFinite(legacyAmount) && legacyAmount > 0) {
        return [{ id: `legacy-${date.getTime()}`, amount: legacyAmount, time: "Previously logged" }];
    }
    return [];
}

function saveWaterLogs(date, logs) {
    localStorage.setItem(getWaterLogEntriesKey(date), JSON.stringify(logs));
    localStorage.setItem(getWaterLogKey(date), String(getWaterAmount(logs)));
    currentWaterLogs = logs;
    currentWaterAmount = getWaterAmount(logs);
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
    showScreen(screens.find((screen) => screen.id === "settings-screen"));
});

const accountSettingsStorageKey = "nutrition-app-account";
const accountSettingsForm = document.querySelector("#account-settings-form");
const accountNameInput = document.querySelector("#account-name");
const accountEmailInput = document.querySelector("#account-email");
const accountSettingsStatus = document.querySelector("#account-settings-status");

try {
    const savedAccount = JSON.parse(localStorage.getItem(accountSettingsStorageKey) || "{}");
    accountNameInput.value = typeof savedAccount.name === "string" ? savedAccount.name : "";
    accountEmailInput.value = typeof savedAccount.email === "string" ? savedAccount.email : "";
} catch {
    accountNameInput.value = "";
    accountEmailInput.value = "";
}

accountSettingsForm.addEventListener("submit", (event) => {
    event.preventDefault();
    localStorage.setItem(accountSettingsStorageKey, JSON.stringify({
        name: accountNameInput.value.trim(),
        email: accountEmailInput.value.trim()
    }));
    accountSettingsStatus.textContent = "Account saved.";
});

const weightSettingsStorageKey = "nutrition-app-weight";
const bodyWeightHistoryStorageKey = "nutrition-app-weight-history";
const weightSettingsForm = document.querySelector("#weight-settings-form");
const currentWeightInput = document.querySelector("#current-weight");
const weightSettingsStatus = document.querySelector("#weight-settings-status");
const savedWeight = Number(localStorage.getItem(weightSettingsStorageKey));
if (Number.isFinite(savedWeight) && savedWeight > 0) {
    currentWeightInput.value = String(savedWeight);
}

let bodyWeightHistory = [];
try {
    const parsedHistory = JSON.parse(localStorage.getItem(bodyWeightHistoryStorageKey) || "[]");
    bodyWeightHistory = Array.isArray(parsedHistory) ? parsedHistory : [];
} catch {
    bodyWeightHistory = [];
}
if (bodyWeightHistory.length === 0 && Number.isFinite(savedWeight) && savedWeight > 0) {
    bodyWeightHistory = [{ dateTime: new Date().toISOString(), weight: savedWeight }];
    localStorage.setItem(bodyWeightHistoryStorageKey, JSON.stringify(bodyWeightHistory));
}

weightSettingsForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const weight = Number(currentWeightInput.value);
    if (!Number.isFinite(weight) || weight <= 0) {
        return;
    }
    localStorage.setItem(weightSettingsStorageKey, String(weight));
    bodyWeightHistory.push({ dateTime: new Date().toISOString(), weight });
    localStorage.setItem(bodyWeightHistoryStorageKey, JSON.stringify(bodyWeightHistory));
    renderBodyWeightProgress();
    weightSettingsStatus.textContent = "Weight saved.";
});

const workoutStorageKey = "fitness-app-workouts";
const workoutLogStorageKey = "fitness-app-workout-logs";
const workoutList = document.querySelector("#workout-list");
const workoutsEmpty = document.querySelector("#workouts-empty");
const recentWorkoutList = document.querySelector("#recent-workout-list");
const recentWorkoutsEmpty = document.querySelector("#recent-workouts-empty");
const createWorkoutForm = document.querySelector("#create-workout-form");
const workoutExerciseFields = document.querySelector("#workout-exercise-fields");
const workoutNameInput = document.querySelector("#workout-name");
const workoutCategoryInput = document.querySelector("#workout-category");
const createWorkoutStatus = document.querySelector("#create-workout-status");
const logWorkoutForm = document.querySelector("#log-workout-form");
const workoutLogExercises = document.querySelector("#workout-log-exercises");
const logWorkoutStatus = document.querySelector("#log-workout-status");
let savedWorkouts = [];
let workoutLogs = [];
let loggingWorkoutId = null;
let editingLogId = null;

try {
    const parsedWorkouts = JSON.parse(localStorage.getItem(workoutStorageKey) || "[]");
    savedWorkouts = Array.isArray(parsedWorkouts) ? parsedWorkouts : [];
} catch {
    savedWorkouts = [];
}
try {
    const parsedLogs = JSON.parse(localStorage.getItem(workoutLogStorageKey) || "[]");
    workoutLogs = Array.isArray(parsedLogs) ? parsedLogs : [];
} catch {
    workoutLogs = [];
}

function persistWorkouts() {
    localStorage.setItem(workoutStorageKey, JSON.stringify(savedWorkouts));
}

function persistWorkoutLogs() {
    localStorage.setItem(workoutLogStorageKey, JSON.stringify(workoutLogs));
}

function createWorkoutExerciseField(exercise = {}) {
    const row = document.createElement("div");
    row.className = "workout-exercise-row";
    row.innerHTML = `
        <label>Exercise name<input class="exercise-name" type="text" maxlength="80" required></label>
        <label>Weight (lb)<input class="exercise-weight" type="number" min="0" step="0.5" inputmode="decimal"></label>
        <label>Reps<input class="exercise-reps" type="number" min="1" step="1" inputmode="numeric"></label>
        <label>Sets<input class="exercise-sets" type="number" min="1" step="1" inputmode="numeric"></label>
        <button class="remove-exercise" type="button">Remove</button>
    `;
    row.querySelector(".exercise-name").value = exercise.name || "";
    row.querySelector(".exercise-weight").value = exercise.weight ?? "";
    row.querySelector(".exercise-reps").value = exercise.reps ?? "";
    row.querySelector(".exercise-sets").value = exercise.sets ?? "";
    row.querySelector(".remove-exercise").addEventListener("click", () => row.remove());
    workoutExerciseFields.appendChild(row);
}

document.querySelector("#create-workout-open").addEventListener("click", () => {
    workoutNameInput.value = "";
    workoutCategoryInput.value = "Strength";
    workoutExerciseFields.replaceChildren();
    createWorkoutExerciseField();
    createWorkoutStatus.textContent = "";
    showScreen(document.querySelector("#create-workout-screen"));
});

document.querySelector("#add-workout-exercise").addEventListener("click", () => createWorkoutExerciseField());

createWorkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const exercises = Array.from(workoutExerciseFields.querySelectorAll(".workout-exercise-row")).map((row) => ({
        name: row.querySelector(".exercise-name").value.trim(),
        weight: Number(row.querySelector(".exercise-weight").value) || 0,
        reps: Number(row.querySelector(".exercise-reps").value) || 0,
        sets: Number(row.querySelector(".exercise-sets").value) || 0
    })).filter((exercise) => exercise.name);
    if (!workoutNameInput.value.trim() || exercises.length === 0) {
        createWorkoutStatus.textContent = "Add a workout name and at least one exercise.";
        return;
    }
    savedWorkouts.push({
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        name: workoutNameInput.value.trim(),
        category: workoutCategoryInput.value,
        exercises
    });
    persistWorkouts();
    renderFitness();
    showScreen(document.querySelector("#fitness-screen"));
});

function formatWorkoutDate(dateTime) {
    const date = new Date(dateTime);
    if (Number.isNaN(date.getTime())) return "Unknown date";
    return date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}

let workoutPendingDeleteId = null;

function closeWorkoutDeleteDialog() {
    workoutPendingDeleteId = null;
    document.querySelector("#workout-delete-dialog").hidden = true;
}

function openWorkoutDeleteDialog(workout) {
    workoutPendingDeleteId = workout.id;
    document.querySelector("#workout-delete-message").textContent =
        `Are you sure you want to delete "${workout.name}"?`;
    document.querySelector("#workout-delete-dialog").hidden = false;
    document.querySelector("#workout-delete-cancel").focus();
}

document.querySelector("#workout-delete-cancel").addEventListener("click", closeWorkoutDeleteDialog);
document.querySelector("#workout-delete-confirm").addEventListener("click", () => {
    if (!workoutPendingDeleteId) return;
    savedWorkouts = savedWorkouts.filter((item) => item.id !== workoutPendingDeleteId);
    persistWorkouts();
    closeWorkoutDeleteDialog();
    renderFitness();
    renderProgress();
});

function renderFitness() {
    workoutList.replaceChildren();
    workoutsEmpty.hidden = savedWorkouts.length > 0;
    savedWorkouts.forEach((workout) => {
        const card = document.createElement("article");
        card.className = "workout-card";
        const heading = document.createElement("div");
        heading.className = "workout-card-heading";
        const title = document.createElement("h3");
        title.textContent = workout.name;
        const category = document.createElement("span");
        category.textContent = workout.category;
        heading.append(title, category);
        const exerciseSummary = document.createElement("p");
        exerciseSummary.textContent = workout.exercises.map((exercise) => exercise.name).join(", ");
        const actions = document.createElement("div");
        actions.className = "workout-card-actions";
        const logButton = document.createElement("button");
        logButton.type = "button";
        logButton.textContent = "Log workout";
        logButton.addEventListener("click", () => openWorkoutLog(workout.id));
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "secondary";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => openWorkoutDeleteDialog(workout));
        actions.append(logButton, deleteButton);
        card.append(heading, exerciseSummary, actions);
        workoutList.appendChild(card);
    });

    recentWorkoutList.replaceChildren();
    const recentLogs = [...workoutLogs].sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime)).slice(0, 10);
    recentWorkoutsEmpty.hidden = recentLogs.length > 0;
    recentLogs.forEach((log) => {
        const card = document.createElement("article");
        card.className = "workout-log-card";
        const title = document.createElement("h3");
        title.textContent = log.workoutName;
        const date = document.createElement("span");
        date.textContent = formatWorkoutDate(log.dateTime);
        const detail = document.createElement("p");
        detail.textContent = `${log.exercises.length} exercises`;
        const actions = document.createElement("div");
        actions.className = "workout-log-card-actions";
        const edit = document.createElement("button");
        edit.type = "button";
        edit.textContent = "Edit";
        edit.addEventListener("click", () => openWorkoutLogEdit(log));
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Remove";
        remove.addEventListener("click", () => {
            workoutLogs = workoutLogs.filter((item) => item.id !== log.id);
            persistWorkoutLogs();
            renderFitness();
            renderProgress();
        });
        actions.append(edit, remove);
        card.append(title, date, detail, actions);
        recentWorkoutList.appendChild(card);
    });
}

function openWorkoutLog(workoutId) {
    const workout = savedWorkouts.find((item) => item.id === workoutId);
    if (!workout) return;
    editingLogId = null;
    loggingWorkoutId = workoutId;
    const now = new Date();
    document.querySelector("#workout-log-date").value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    document.querySelector("#workout-log-time").value = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    document.querySelector("#workout-log-notes").value = "";
    logWorkoutStatus.textContent = "";
    workoutLogExercises.replaceChildren();
    workout.exercises.forEach((exercise) => {
        const card = document.createElement("div");
        card.className = "workout-log-exercise";
        card.dataset.name = exercise.name;
        card.innerHTML = `
            <h3></h3>
            <div class="workout-log-fields">
                <label>Weight (lb)<input class="log-weight" type="number" min="0" step="0.5" inputmode="decimal"></label>
                <label>Reps<input class="log-reps" type="number" min="0" step="1" inputmode="numeric"></label>
                <label>Sets<input class="log-sets" type="number" min="0" step="1" inputmode="numeric"></label>
            </div>
        `;
        card.querySelector("h3").textContent = exercise.name;
        card.querySelector(".log-weight").value = exercise.weight || "";
        card.querySelector(".log-reps").value = exercise.reps || "";
        card.querySelector(".log-sets").value = exercise.sets || "";
        workoutLogExercises.appendChild(card);
    });
    document.querySelector("#log-workout-screen h1").textContent = "Log workout";
    showScreen(document.querySelector("#log-workout-screen"));
}

function openWorkoutLogEdit(log) {
    editingLogId = log.id;
    loggingWorkoutId = log.workoutId || null;
    const dateTime = new Date(log.dateTime);
    document.querySelector("#workout-log-date").value = `${dateTime.getFullYear()}-${String(dateTime.getMonth() + 1).padStart(2, "0")}-${String(dateTime.getDate()).padStart(2, "0")}`;
    document.querySelector("#workout-log-time").value = `${String(dateTime.getHours()).padStart(2, "0")}:${String(dateTime.getMinutes()).padStart(2, "0")}`;
    document.querySelector("#workout-log-notes").value = log.notes || "";
    logWorkoutStatus.textContent = "";
    workoutLogExercises.replaceChildren();
    log.exercises.forEach((exercise) => {
        const card = document.createElement("div");
        card.className = "workout-log-exercise";
        card.dataset.name = exercise.name;
        card.innerHTML = `
            <h3></h3>
            <div class="workout-log-fields">
                <label>Weight (lb)<input class="log-weight" type="number" min="0" step="0.5" inputmode="decimal"></label>
                <label>Reps<input class="log-reps" type="number" min="0" step="1" inputmode="numeric"></label>
                <label>Sets<input class="log-sets" type="number" min="0" step="1" inputmode="numeric"></label>
            </div>
        `;
        card.querySelector("h3").textContent = exercise.name;
        card.querySelector(".log-weight").value = exercise.weight || "";
        card.querySelector(".log-reps").value = exercise.reps || "";
        card.querySelector(".log-sets").value = exercise.sets || "";
        workoutLogExercises.appendChild(card);
    });
    document.querySelector("#log-workout-screen h1").textContent = "Edit workout log";
    showScreen(document.querySelector("#log-workout-screen"));
}

logWorkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const workout = savedWorkouts.find((item) => item.id === loggingWorkoutId);
    const existingLog = workoutLogs.find((item) => item.id === editingLogId);
    if (!workout && !existingLog) return;
    const date = document.querySelector("#workout-log-date").value;
    const time = document.querySelector("#workout-log-time").value;
    if (!date || !time) return;
    const exercises = Array.from(workoutLogExercises.querySelectorAll(".workout-log-exercise")).map((card) => ({
        name: card.dataset.name,
        weight: Number(card.querySelector(".log-weight").value) || 0,
        reps: Number(card.querySelector(".log-reps").value) || 0,
        sets: Number(card.querySelector(".log-sets").value) || 0
    }));
    if (existingLog) {
        existingLog.dateTime = `${date}T${time}:00`;
        existingLog.notes = document.querySelector("#workout-log-notes").value.trim();
        existingLog.exercises = exercises;
    } else {
        workoutLogs.push({
            id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
            workoutId: workout.id,
            workoutName: workout.name,
            dateTime: `${date}T${time}:00`,
            notes: document.querySelector("#workout-log-notes").value.trim(),
            exercises
        });
    }
    persistWorkoutLogs();
    renderFitness();
    renderProgress();
    showScreen(document.querySelector("#fitness-screen"));
});

function createProgressStat(label, value) {
    const stat = document.createElement("div");
    stat.className = "progress-stat";
    const name = document.createElement("span");
    name.textContent = label;
    const amount = document.createElement("strong");
    amount.textContent = value;
    stat.append(name, amount);
    return stat;
}

function renderBodyWeightProgress() {
    const summary = document.querySelector("#body-weight-summary");
    const history = document.querySelector("#body-weight-history");
    if (!summary || !history) return;

    const entries = [...bodyWeightHistory]
        .filter((entry) => Number.isFinite(entry.weight) && entry.weight > 0)
        .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
    summary.replaceChildren();
    history.replaceChildren();
    if (entries.length === 0) {
        summary.innerHTML = "";
        history.innerHTML = '<p class="fitness-empty">Save your weight in Settings to see body weight progress.</p>';
        return;
    }

    const latest = entries[entries.length - 1].weight;
    const previous = entries.length > 1 ? entries[entries.length - 2].weight : latest;
    const change = latest - previous;
    summary.append(
        createProgressStat("Current weight", `${latest} lb`),
        createProgressStat("Change", `${change >= 0 ? "+" : ""}${change} lb`)
    );

    const chart = document.createElement("div");
    chart.className = "exercise-history-chart";
    const width = 560;
    const height = 220;
    const padding = { top: 16, right: 16, bottom: 34, left: 44 };
    const values = entries.map((entry) => entry.weight);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const range = maxValue - minValue || 1;
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    const xForIndex = (index) => padding.left + (entries.length === 1
        ? chartWidth / 2
        : (index / (entries.length - 1)) * chartWidth);
    const yForValue = (value) => padding.top + ((maxValue - value) / range) * chartHeight;

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Body weight progress line chart");
    svg.classList.add("exercise-history-line-chart");

    [0, 0.5, 1].forEach((ratio) => {
        const y = padding.top + ratio * chartHeight;
        const gridLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
        gridLine.setAttribute("x1", padding.left);
        gridLine.setAttribute("x2", width - padding.right);
        gridLine.setAttribute("y1", y);
        gridLine.setAttribute("y2", y);
        gridLine.classList.add("exercise-chart-grid-line");
        svg.appendChild(gridLine);

        const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
        label.setAttribute("x", padding.left - 8);
        label.setAttribute("y", y + 4);
        label.setAttribute("text-anchor", "end");
        label.classList.add("exercise-chart-axis-label");
        label.textContent = `${Math.round(maxValue - ratio * range)} lb`;
        svg.appendChild(label);
    });

    const points = entries.map((entry, index) => `${xForIndex(index)},${yForValue(entry.weight)}`).join(" ");
    const line = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    line.setAttribute("points", points);
    line.classList.add("exercise-chart-line");
    svg.appendChild(line);

    entries.forEach((entry, index) => {
        const x = xForIndex(index);
        const y = yForValue(entry.weight);
        const point = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        point.setAttribute("cx", x);
        point.setAttribute("cy", y);
        point.setAttribute("r", 5);
        point.classList.add("exercise-chart-point");
        svg.appendChild(point);

        const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
        label.setAttribute("x", x);
        label.setAttribute("y", height - 8);
        label.setAttribute("text-anchor", "middle");
        label.classList.add("exercise-chart-axis-label");
        label.textContent = new Date(entry.dateTime).toLocaleDateString([], { month: "short", day: "numeric" });
        svg.appendChild(label);
    });

    chart.appendChild(svg);
    history.appendChild(chart);
}

function renderProgress() {
    renderBodyWeightProgress();
    const workoutSelect = document.querySelector("#progress-workout");
    const exerciseSelect = document.querySelector("#progress-exercise");
    const workoutKey = (log) => log.workoutId ? `id:${log.workoutId}` : `name:${log.workoutName || "Workout"}`;
    const workouts = new Map();
    workoutLogs.forEach((log) => {
        const key = workoutKey(log);
        if (!workouts.has(key)) {
            workouts.set(key, log.workoutName || "Workout");
        }
    });

    const selectedWorkout = workoutSelect.value;
    workoutSelect.replaceChildren();
    workouts.forEach((name, key) => {
        const option = document.createElement("option");
        option.value = key;
        option.textContent = name;
        workoutSelect.appendChild(option);
    });
    if (workouts.has(selectedWorkout)) workoutSelect.value = selectedWorkout;

    if (workouts.size === 0) {
        workoutSelect.disabled = true;
        exerciseSelect.disabled = true;
        exerciseSelect.replaceChildren();
        document.querySelector("#progress-summary").replaceChildren();
        document.querySelector("#exercise-history").innerHTML = '<p class="fitness-empty">Log a workout with exercises to see progress.</p>';
        return;
    }

    workoutSelect.disabled = false;
    const selectedWorkoutKey = workoutSelect.value;
    const workoutLogsForSelection = workoutLogs.filter((log) => workoutKey(log) === selectedWorkoutKey);
    const names = [...new Set(workoutLogsForSelection.flatMap((log) => log.exercises.map((exercise) => exercise.name)))].sort();
    const selectedExercise = exerciseSelect.value;
    exerciseSelect.replaceChildren();
    names.forEach((name) => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        exerciseSelect.appendChild(option);
    });
    if (names.includes(selectedExercise)) exerciseSelect.value = selectedExercise;
    if (names.length === 0) {
        exerciseSelect.disabled = true;
        document.querySelector("#progress-summary").replaceChildren();
        document.querySelector("#exercise-history").innerHTML = '<p class="fitness-empty">Log a workout with exercises to see progress.</p>';
        return;
    }
    exerciseSelect.disabled = false;
    const exerciseName = exerciseSelect.value;
    const entries = workoutLogsForSelection
        .map((log) => ({ log, exercise: log.exercises.find((item) => item.name === exerciseName) }))
        .filter((entry) => entry.exercise)
        .sort((a, b) => new Date(a.log.dateTime) - new Date(b.log.dateTime));
    const weights = entries.map((entry) => entry.exercise.weight).filter((weight) => weight > 0);
    const latest = weights.length ? weights[weights.length - 1] : 0;
    const previous = weights.length > 1 ? weights[weights.length - 2] : latest;
    const change = latest - previous;
    const summary = document.querySelector("#progress-summary");
    summary.replaceChildren(
        createProgressStat("Latest weight", `${latest || 0} lb`),
        createProgressStat("Change", `${change >= 0 ? "+" : ""}${change} lb`),
        createProgressStat("Sessions", String(entries.length))
    );
    const history = document.querySelector("#exercise-history");
    history.replaceChildren();
    const chart = document.createElement("div");
    chart.className = "exercise-history-chart";
    const chartEntries = entries.filter((entry) => entry.exercise.weight > 0);
    if (chartEntries.length === 0) {
        history.innerHTML = '<p class="fitness-empty">No weight values logged for this exercise.</p>';
        return;
    }

    const width = 560;
    const height = 220;
    const padding = { top: 16, right: 16, bottom: 34, left: 44 };
    const chartWeights = chartEntries.map((entry) => entry.exercise.weight);
    const minWeight = Math.min(...chartWeights);
    const maxWeight = Math.max(...chartWeights);
    const weightRange = maxWeight - minWeight || 1;
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    const xForIndex = (index) => padding.left + (chartEntries.length === 1
        ? chartWidth / 2
        : (index / (chartEntries.length - 1)) * chartWidth);
    const yForWeight = (weight) => padding.top + ((maxWeight - weight) / weightRange) * chartHeight;

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", `${exerciseName} weight history line chart`);
    svg.classList.add("exercise-history-line-chart");

    [0, 0.5, 1].forEach((ratio) => {
        const y = padding.top + ratio * chartHeight;
        const gridLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
        gridLine.setAttribute("x1", padding.left);
        gridLine.setAttribute("x2", width - padding.right);
        gridLine.setAttribute("y1", y);
        gridLine.setAttribute("y2", y);
        gridLine.classList.add("exercise-chart-grid-line");
        svg.appendChild(gridLine);

        const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
        label.setAttribute("x", padding.left - 8);
        label.setAttribute("y", y + 4);
        label.setAttribute("text-anchor", "end");
        label.classList.add("exercise-chart-axis-label");
        label.textContent = `${Math.round(maxWeight - ratio * weightRange)} lb`;
        svg.appendChild(label);
    });

    const points = chartEntries.map((entry, index) => {
        const x = xForIndex(index);
        const y = yForWeight(entry.exercise.weight);
        return `${x},${y}`;
    }).join(" ");

    const line = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    line.setAttribute("points", points);
    line.classList.add("exercise-chart-line");
    svg.appendChild(line);

    chartEntries.forEach((entry, index) => {
        const x = xForIndex(index);
        const y = yForWeight(entry.exercise.weight);
        const point = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        point.setAttribute("cx", x);
        point.setAttribute("cy", y);
        point.setAttribute("r", 5);
        point.classList.add("exercise-chart-point");
        point.setAttribute("aria-label", `${entry.exercise.weight} lb on ${new Date(entry.log.dateTime).toLocaleDateString()}`);
        svg.appendChild(point);

        const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
        label.setAttribute("x", x);
        label.setAttribute("y", height - 8);
        label.setAttribute("text-anchor", "middle");
        label.classList.add("exercise-chart-axis-label");
        label.textContent = new Date(entry.log.dateTime).toLocaleDateString([], { month: "short", day: "numeric" });
        svg.appendChild(label);
    });

    chart.appendChild(svg);
    history.appendChild(chart);
}

document.querySelector("#progress-workout").addEventListener("change", renderProgress);
document.querySelector("#progress-exercise").addEventListener("change", renderProgress);
document.querySelector('.dock-button[data-screen="progress-screen"]').addEventListener("click", renderProgress);
renderFitness();
renderProgress();
renderBodyWeightProgress();

const waterLogAmount = document.querySelector("#water-log-amount");
const waterEntryForm = document.querySelector("#water-entry-form");
const waterLogList = document.querySelector("#water-log-list");
const waterLogEmpty = document.querySelector("#water-log-empty");

function renderWaterLogs() {
    waterLogList.replaceChildren();
    waterLogEmpty.hidden = currentWaterLogs.length > 0;

    currentWaterLogs.forEach((log) => {
        const item = document.createElement("li");
        const details = document.createElement("div");
        const amount = document.createElement("strong");
        const time = document.createElement("span");
        const removeButton = document.createElement("button");

        amount.textContent = `${formatNutritionAmount(log.amount)} oz`;
        time.textContent = log.time || "Time unavailable";
        removeButton.type = "button";
        removeButton.textContent = "Remove";
        removeButton.setAttribute("aria-label", `Remove ${formatNutritionAmount(log.amount)} ounce water log`);
        removeButton.addEventListener("click", () => {
            saveWaterLogs(selectedDate, currentWaterLogs.filter((entry) => entry.id !== log.id));
            renderWaterLogs();
            renderNutritionOverview();
        });

        details.append(amount, time);
        item.append(details, removeButton);
        waterLogList.appendChild(item);
    });
}

waterEntryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const amount = Number(waterLogAmount.value);
    if (!Number.isFinite(amount) || amount <= 0) {
        return;
    }

    const now = new Date();
    currentWaterLogs = [...currentWaterLogs, {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        amount,
        time: now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    }];
    saveWaterLogs(selectedDate, currentWaterLogs);
    waterEntryForm.reset();
    renderWaterLogs();
    renderNutritionOverview();
});

document.querySelector("#water-log-toggle").addEventListener("click", renderWaterLogs);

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
            currentWaterLogs = loadWaterLogs(selectedDate);
            currentWaterAmount = getWaterAmount(currentWaterLogs);
            renderWaterLogs();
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