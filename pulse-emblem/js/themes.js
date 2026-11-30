var THEME_PRESETS = {
	pulse: {
		name: "Pulse",
		colors: { primary: "#E6007A", secondary: "#7B3FE4", accent: "#00D4AA", bg: "#0D0D12", surface: "#1A1A24", border: "#2A2A3A", text: "#F0F0F5", muted: "#8888A0" }
	},
	midnight: {
		name: "Midnight",
		colors: { primary: "#3B82F6", secondary: "#6366F1", accent: "#22D3EE", bg: "#09090F", surface: "#141420", border: "#252535", text: "#E8E8F0", muted: "#7A7A90" }
	},
	ember: {
		name: "Ember",
		colors: { primary: "#F97316", secondary: "#EF4444", accent: "#FBBF24", bg: "#120A08", surface: "#1E1210", border: "#3A2820", text: "#F5EDE8", muted: "#9A8070" }
	}
};

function loadSavedTheme() {
	var saved = localStorage.getItem("pulse-emblem-theme");
	if (saved && THEME_PRESETS[saved]) applyThemePreset(saved);
}

function applyThemePreset(key) {
	var preset = THEME_PRESETS[key];
	if (!preset) return;
	CONFIG.colors = Object.assign({}, CONFIG.colors, preset.colors);
	applyTheme();
	localStorage.setItem("pulse-emblem-theme", key);
	var select = document.getElementById("theme-select");
	if (select) select.value = key;
}

function initThemeSelector() {
	var select = document.getElementById("theme-select");
	if (!select) return;
	select.innerHTML = "";
	Object.keys(THEME_PRESETS).forEach(function(key) {
		var opt = document.createElement("option");
		opt.value = key;
		opt.textContent = THEME_PRESETS[key].name;
		select.appendChild(opt);
	});
	loadSavedTheme();
}
