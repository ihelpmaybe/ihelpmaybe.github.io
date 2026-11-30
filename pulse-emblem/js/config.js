var CONFIG = {
	name: "Pulse Emblem Editor",
	tagline: "Design emblems for PulseChain",
	colors: {
		primary: "#E6007A",
		secondary: "#7B3FE4",
		accent: "#00D4AA",
		bg: "#0D0D12",
		surface: "#1A1A24",
		border: "#2A2A3A",
		text: "#F0F0F5",
		muted: "#8888A0"
	},
	canvas: { width: 300, height: 300 },
	exportSizes: [512, 1024],
	emblemCount: 6532,
	maxLayers: 32,
	maxCatalogPatterns: 30,
	customCatalogKey: "pulse-emblem-catalog",
	storageKey: "pulse-emblem-draft",
	sessionKey: "pulse-emblem-session",
	maxCustomImageBytes: 2000000,
	uploadWarnBytes: 200000,
	uploadMaxDim: 512
};

function applyTheme() {
	var root = document.documentElement;
	root.style.setProperty("--color-primary", CONFIG.colors.primary);
	root.style.setProperty("--color-secondary", CONFIG.colors.secondary);
	root.style.setProperty("--color-accent", CONFIG.colors.accent);
	root.style.setProperty("--color-bg", CONFIG.colors.bg);
	root.style.setProperty("--color-surface", CONFIG.colors.surface);
	root.style.setProperty("--color-border", CONFIG.colors.border);
	root.style.setProperty("--color-text", CONFIG.colors.text);
	root.style.setProperty("--color-muted", CONFIG.colors.muted);
	document.title = CONFIG.name;
}
