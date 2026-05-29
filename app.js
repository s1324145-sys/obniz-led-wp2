const Obniz = require("obniz");
const fetch = require("node-fetch");

// obniz ID
const OBNIZ_ID = "9024-3509";
const obniz = new Obniz(OBNIZ_ID);

// OpenWeather API Key (using the one found in previous code)
const API_KEY = "726389d2e48b5994d57b3a0eaf08e407";
const CITY = "Tokyo";
const LAT = 35.6895;
const LON = 139.6917;

obniz.onconnect = async () => {
  console.log("Connected to obniz:", OBNIZ_ID);

  // LED Setup (WS2812 connected to pin 0)
  const led = obniz.wired("WS2812", { din: 0 });
  led.length = 15;

  // Initial Clear
  led.clear();
  led.write();

  async function update() {
    console.log("Updating data...");
    try {
      // 1. Fetch Weather and Humidity
      const wRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${CITY}&appid=${API_KEY}&units=metric`);
      const wData = await wRes.json();

      // 2. Fetch UV Index
      const uvRes = await fetch(`https://api.openweathermap.org/data/2.5/uvi?lat=${LAT}&lon=${LON}&appid=${API_KEY}`);
      const uvData = await uvRes.json();

      const weather = wData.weather[0].main;
      const humidity = wData.main.humidity;
      const uv = uvData.value;
      const pollen = 5; // Placeholder for Pollen (requires specific Japanese API for real data)

      console.log(`Weather: ${weather}, UV: ${uv}, Humidity: ${humidity}%, Pollen: ${pollen}`);

      // --- Block 1: Weather (LED 0-3) ---
      let weatherColor = [255, 255, 255]; // Default White
      if (weather === "Clear") weatherColor = [255, 255, 0]; // Yellow
      else if (weather === "Clouds") weatherColor = [100, 100, 100]; // Gray
      else if (weather === "Rain" || weather === "Drizzle") weatherColor = [0, 0, 255]; // Blue
      else if (weather === "Thunderstorm") weatherColor = [128, 0, 128]; // Purple
      else if (weather === "Snow") weatherColor = [0, 255, 255]; // Cyan

      for (let i = 0; i <= 3; i++) led.single(i, weatherColor);

      // --- Block 2: UV (LED 4-7) ---
      let uvColor = [0, 255, 0]; // Low (Green)
      if (uv >= 11) uvColor = [128, 0, 128]; // Extreme (Purple)
      else if (uv >= 8) uvColor = [255, 0, 0]; // Very High (Red)
      else if (uv >= 6) uvColor = [255, 165, 0]; // High (Orange)
      else if (uv >= 3) uvColor = [255, 255, 0]; // Moderate (Yellow)

      for (let i = 4; i <= 7; i++) led.single(i, uvColor);

      // --- Block 3: Pollen (LED 8-11) ---
      let pollenColor = [0, 255, 0]; // Low (Green)
      if (pollen >= 8) pollenColor = [255, 0, 0]; // Very High
      else if (pollen >= 5) pollenColor = [255, 165, 0]; // High
      else if (pollen >= 2) pollenColor = [255, 255, 0]; // Moderate

      for (let i = 8; i <= 11; i++) led.single(i, pollenColor);

      // --- Block 4: Humidity (LED 12-14) ---
      let humColor = [0, 255, 0]; // Comfortable (Green)
      if (humidity > 70) humColor = [0, 0, 255]; // Humid (Blue)
      else if (humidity < 30) humColor = [255, 69, 0]; // Dry (OrangeRed)

      for (let i = 12; i <= 14; i++) led.single(i, humColor);

      led.write();
      console.log("LEDs updated successfully.");
    } catch (error) {
      console.error("Error updating display:", error);
    }
  }

  // Run immediately and then every 30 minutes
  update();
  setInterval(update, 30 * 60 * 1000);
};
