var customCatalog = [];
var catalogSrc = {};

function loadCustomCatalog() {
	try {
		var raw = localStorage.getItem(CONFIG.customCatalogKey);
		customCatalog = raw ? JSON.parse(raw) : [];
	} catch (err) {
		console.warn("Could not load custom catalog:", err);
		customCatalog = [];
	}
	syncEmblemdataCustom();
}

function saveCustomCatalog() {
	try {
		localStorage.setItem(CONFIG.customCatalogKey, JSON.stringify(customCatalog));
	} catch (err) {
		console.warn("Could not save custom catalog:", err);
		if (err && err.name === "QuotaExceededError") {
			setExportStatus("Pattern catalog full — remove old patterns or use smaller images.");
		}
	}
}

function syncEmblemdataCustom() {
	emblemdata.custom = customCatalog.map(function(entry) { return entry.name; });
}

function uniquePatternName(base) {
	base = (base || "Pattern").trim().slice(0, 40) || "Pattern";
	var name = base;
	var n = 2;
	while (customCatalog.some(function(e) { return e.name === name; })) {
		name = base + " " + n;
		n++;
	}
	return name;
}

function registerCatalogIcon(editor, entry) {
	catalogSrc[entry.name] = entry.dataUrl;
	if (!editor.icons[entry.name]) {
		var img = new Image();
		img.name = entry.name;
		img.src = entry.dataUrl;
		editor.icons[entry.name] = img;
	}
	editor.catalogSrc = catalogSrc;
}

function initCatalogForEditor(editor) {
	catalogSrc = {};
	for (var i = 0; i < customCatalog.length; i++) {
		registerCatalogIcon(editor, customCatalog[i]);
	}
	if (editor) editor.loadedTabs.custom = false;
}

function refreshCustomCatalogTab() {
	if (!editor) return;
	initCatalogForEditor(editor);
	editor.refreshCustomCatalog();
}

function addPatternFromFile(file) {
	if (!file) return Promise.reject(new Error("No file"));
	if (customCatalog.length >= (CONFIG.maxCatalogPatterns || 30)) {
		alert("Pattern catalog is full (" + (CONFIG.maxCatalogPatterns || 30) + " max). Remove patterns in the MY PATTERNS tab to add more.");
		return Promise.reject(new Error("Catalog full"));
	}
	if (!file.type.startsWith("image/") && !file.name.toLowerCase().endsWith(".svg")) {
		alert("Please choose an image file (PNG, JPG, WebP, GIF, or SVG).");
		return Promise.reject(new Error("Bad type"));
	}
	if (file.size > (CONFIG.maxCustomImageBytes || 2000000)) {
		alert("Image too large. Max size is " + formatBytes(CONFIG.maxCustomImageBytes || 2000000) + ".");
		return Promise.reject(new Error("Too large"));
	}
	if (!confirmLargeUpload(file)) return Promise.reject(new Error("Cancelled"));

	return prepareImageFile(file).then(function(dataUrl) {
		var name = uniquePatternName(file.name.replace(/\.[^.]+$/, ""));
		var entry = {
			id: "c" + Date.now(),
			name: name,
			dataUrl: dataUrl
		};
		customCatalog.push(entry);
		saveCustomCatalog();
		syncEmblemdataCustom();
		if (editor) {
			registerCatalogIcon(editor, entry);
			refreshCustomCatalogTab();
			if (!document.getElementById("editor").classList.contains("open")) {
				openEditor();
			}
			editor.changetab("custom");
		}
		var approx = formatBytes(Math.round(dataUrl.length * 0.75));
		setExportStatus("Added \"" + name + "\" to pattern catalog (" + approx + ")");
		return entry;
	});
}

function removePattern(name) {
	if (!confirm("Remove \"" + name + "\" from your pattern catalog?")) return;
	customCatalog = customCatalog.filter(function(e) { return e.name !== name; });
	delete catalogSrc[name];
	if (editor && editor.icons[name]) delete editor.icons[name];
	saveCustomCatalog();
	syncEmblemdataCustom();
	refreshCustomCatalogTab();
	setExportStatus("Removed \"" + name + "\" from catalog");
}

function triggerCatalogUpload() {
	document.getElementById("catalog-upload").click();
}

function uploadPatternToCatalog(input) {
	var file = input.files[0];
	if (!file) return;
	addPatternFromFile(file).catch(function(err) {
		if (err && err.message !== "Cancelled" && err.message !== "Catalog full") {
			console.error(err);
		}
	});
	input.value = "";
}

loadCustomCatalog();
