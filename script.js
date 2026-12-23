const $ = (selector) => document.querySelector(selector);
const choices = document.querySelectorAll(".choices button");
const flowers = ["🌸", "🌷", "🌻", "🌹", "🌼", "🌺"];

let duration = 25 * 60; // in seconds
let endTime = 0;
let timer = null;
let garden = load();

function load() {
    try {
        return JSON.parse(localStorage.getItem("garden")) || [];
    } catch (error) {
        return [];
    }
}

function save() {
    try {
        localStorage.setItem("garden", JSON.stringify(garden));
    } catch (error) {}
}

// Show the time left as minutes:seconds
function showTime(seconds, target = "#time") {
    const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
    const rest = String(seconds % 60).padStart(2, "0");
    $(target).textContent = `${minutes}:${rest}`;
}

// progress goes from 0 (seed) to 1 (full flower)
function grow(progress) {
    $("#stem").setAttribute("y2", 180 - 105 * progress);
    $("#leaves").style.opacity = progress > 0.35 ? 1 : 0;
    $("#flower").style.opacity = progress > 0.75 ? 1 : 0;
}

function showGarden() {
    $("#garden").innerHTML = "";
    garden.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item.flower;
        li.title = item.task;
        $("#garden").appendChild(li);
    });
    $("#count").textContent = garden.length;
}

function stop(message) {
    clearInterval(timer);
    timer = null;
    $("#start").textContent = "Plant a seed";
    $("#message").textContent = message;
    choices.forEach((button) => (button.disabled = false));
    $("#custom").disabled = false;
    showTime(duration);
}

function tick() {
    // Using the clock keeps the timer right even in a background tab
    const left = Math.max(0, Math.round((endTime - Date.now()) / 1000));
    showTime(left);
    grow(1 - left / duration);

    if (left === 0) {
        const flower = flowers[Math.floor(Math.random() * flowers.length)];
        garden.push({ flower, task: $("#task").value.trim() || "Focus time" });
        save();
        showGarden();
        stop(`Well done! You grew a ${flower}`);
    }
}

$("#start").addEventListener("click", () => {
    if (timer) {
        grow(0);
        stop("You gave up, so the seed did not grow.");
        return;
    }
    stopBreak("Break over. Time to focus!");
    endTime = Date.now() + duration * 1000;
    timer = setInterval(tick, 250);
    grow(0);
    $("#start").textContent = "Give up";
    $("#message").textContent = "Growing... stay focused!";
    choices.forEach((button) => (button.disabled = true));
    $("#custom").disabled = true;
});

choices.forEach((button) => {
    button.addEventListener("click", () => {
        choices.forEach((other) => other.classList.remove("active"));
        button.classList.add("active");
        $("#custom").value = "";
        duration = Math.round(button.dataset.minutes * 60);
        showTime(duration);
        grow(0);
        $("#message").textContent = "";
    });
});

// Custom number of minutes
$("#custom").addEventListener("input", () => {
    const minutes = Math.floor(Number($("#custom").value));
    if (timer || minutes < 1 || minutes > 180) return;
    choices.forEach((button) => button.classList.remove("active"));
    duration = minutes * 60;
    showTime(duration);
    grow(0);
    $("#message").textContent = "";
});

$("#clear").addEventListener("click", () => {
    garden = [];
    save();
    showGarden();
});

// Break timer
const breakButtons = document.querySelectorAll("[data-break]");
let breakTimer = null;

function stopBreak(message) {
    if (!breakTimer) return;
    clearInterval(breakTimer);
    breakTimer = null;
    $("#end-break").disabled = true;
    $("#break-message").textContent = message;
}

breakButtons.forEach((button) => {
    button.addEventListener("click", () => {
        if (timer) {
            $("#break-message").textContent = "Finish your focus session first.";
            return;
        }
        clearInterval(breakTimer);
        const breakEnd = Date.now() + button.dataset.break * 60 * 1000;

        function breakTick() {
            const left = Math.max(0, Math.round((breakEnd - Date.now()) / 1000));
            showTime(left, "#break-time");
            if (left === 0) stopBreak("Break finished. Ready to grow another flower?");
        }

        breakTimer = setInterval(breakTick, 250);
        $("#end-break").disabled = false;
        $("#break-message").textContent = "Enjoy your break!";
        breakTick();
    });
});

$("#end-break").addEventListener("click", () => stopBreak("Break ended."));

grow(0);
showGarden();