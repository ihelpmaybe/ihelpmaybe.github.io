var editor;
var persistTimer = null;
var bootRestored = false;

window.onload = function() {
	try {
		applyTheme();
		initThemeSelector();
		document.getElementById("app-title").textContent = CONFIG.name;
		document.getElementById("app-tagline").textContent = CONFIG.tagline;
		editor = new editorClass();
		window.addEventListener("beforeunload", persistDraftNow);
		window.addEventListener("pagehide", persistDraftNow);
		document.addEventListener("visibilitychange", function() {
			if (document.visibilityState === "hidden") persistDraftNow();
		});
		window.addEventListener("resize", resizeLayout);
	} catch (err) {
		console.error("Failed to start editor:", err);
		finishBoot();
	}
	setTimeout(function() {
		var spinner = document.getElementById("spinner");
		if (spinner && !spinner.classList.contains("hidden")) {
			console.warn("Boot timeout — forcing UI visible");
			finishBoot();
		}
	}, 5000);
};

function hideSpinner() {
	var spinner = document.getElementById("spinner");
	if (spinner) spinner.classList.add("hidden");
}

function finishBoot() {
	document.getElementById("playercard").classList.remove("hidden");
	hideSpinner();
}

function seedDefaultEmblem(callback) {
	if (editor.stack.length > 0) {
		callback();
		return;
	}
	editor.ensureIcon("Type Bold A", function(icon) {
		editor.icons["Type Bold A"] = icon;
		editor.stack.push(editor.createLayerData(icon, "Type Bold A"));
		editor.stacki = 0;
		editor.ensureSvgFilter(0);
		editor.generatestackcanvas();
		editor.buildLayerStrip();
		editor.changestacki(0);
		callback();
	});
}

function loadedall() {
	finishBoot();

	try {
		var urlParams = new URLSearchParams(window.location.search);
		if (urlParams.has("load")) {
			document.getElementById("datatext").value = urlParams.get("load");
			loaddata();
			return;
		}

		var draft = localStorage.getItem(CONFIG.storageKey);
		if (draft) {
			document.getElementById("datatext").value = draft;
			loaddata();
			return;
		}

		editor.changestacki(0);
		editor.changemode("main");

		seedDefaultEmblem(function() {
			editor.draw();
			updateimgs();
			restoreSessionAfterLoad();
			persistDraft();
		});
	} catch (err) {
		console.error("Editor init error:", err);
	}
}

var canvasURL = null;
function updateimgs(func) {
	if (!editor) return;
	if (canvasURL) URL.revokeObjectURL(canvasURL);
	try {
		editor.canvas.toBlob(function(blob) {
			if (!blob) return;
			canvasURL = URL.createObjectURL(blob);
			var bigemblem = document.getElementById("bigemblem");
			if (func) bigemblem.onload = func;
			bigemblem.src = canvasURL;
		});
	} catch (err) {
		console.warn("Preview update failed:", err);
	}
}

function savedata() {
	var output = {
		stack: editor.stack.map(function(x) {
			if (!x || x._awaitingShape) return null;
			var obj = JSON.parse(JSON.stringify(x));
			delete obj.img;
			delete obj.canvas;
			delete obj.ctx;
			delete obj._awaitingShape;
			return obj;
		}).filter(Boolean)
	};
	var json = JSON.stringify(output);
	document.getElementById("datatext").value = Base64.encodeURI(pako.deflate(json, { to: "string" }));
	syncSaveTextareas();
}

function saveSession(override) {
	try {
		var session = override || {
			editorOpen: document.getElementById("editor").classList.contains("open"),
			stacki: editor ? editor.stacki : 0,
			mode: editor ? editor.mode : "main"
		};
		var raw = JSON.stringify(session);
		sessionStorage.setItem(CONFIG.sessionKey, raw);
		try {
			localStorage.setItem(CONFIG.sessionKey, raw);
		} catch (lsErr) { /* ignore quota */ }
	} catch (err) {
		console.warn("Could not save session:", err);
	}
}

function readSession() {
	try {
		var raw = sessionStorage.getItem(CONFIG.sessionKey) || localStorage.getItem(CONFIG.sessionKey);
		return raw ? JSON.parse(raw) : null;
	} catch (err) {
		return null;
	}
}

function persistDraft() {
	if (!editor) return;
	try {
		savedata();
		var data = document.getElementById("datatext").value;
		if (data) {
			localStorage.setItem(CONFIG.storageKey, data);
			try {
				localStorage.setItem(CONFIG.storageKey + "-backup", data);
			} catch (backupErr) { /* ignore backup quota */ }
		}
		// Don't overwrite editorOpen until boot restore has run — otherwise refresh
		// saves "closed" while the editor UI is still hidden and kicks you home.
		if (bootRestored) saveSession();
	} catch (err) {
		console.warn("Could not save draft:", err);
		if (err && err.name === "QuotaExceededError") {
			setExportStatus("Draft too large to auto-save. Export or remove large uploads.");
		}
	}
}

function persistDraftNow() {
	clearTimeout(persistTimer);
	persistDraft();
}

function schedulePersistDraft() {
	clearTimeout(persistTimer);
	persistTimer = setTimeout(persistDraft, 150);
}

function restoreSessionAfterLoad() {
	if (bootRestored || !editor) return;
	bootRestored = true;
	try {
		var session = readSession();
		if (!session || !session.editorOpen) {
			saveSession();
			return;
		}
		openEditor({ preserveMode: true });
		if (editor.stack.length > 0) {
			var idx = typeof session.stacki === "number" ? session.stacki : 0;
			editor.changestacki(Math.min(Math.max(0, idx), editor.stack.length - 1));
			editor.buildLayerStrip();
		}
		var mode = session.mode || "main";
		if (mode === "layer" || mode === "picker" || mode === "main") {
			editor.changemode(mode);
		}
		editor.draw();
		saveSession({
			editorOpen: true,
			stacki: editor.stacki,
			mode: editor.mode
		});
	} catch (err) {
		console.warn("Could not restore editor session:", err);
	}
}

function loaddata() {
	var raw = document.getElementById("datatext").value;
	try {
		applyLoadedData(raw);
	} catch (err) {
		console.error("Load failed:", err);
		var backup = localStorage.getItem(CONFIG.storageKey + "-backup");
		if (backup && backup !== raw) {
			try {
				document.getElementById("datatext").value = backup;
				applyLoadedData(backup);
				finishBoot();
				return;
			} catch (retryErr) {
				console.error("Backup load failed:", retryErr);
			}
		}
		console.warn("Starting fresh — saved draft could not be loaded.");
		seedDefaultEmblem(function() {
			editor.draw();
			updateimgs();
			restoreSessionAfterLoad();
		});
	}
	finishBoot();
}

function applyLoadedData(raw) {
	var input;
	if (raw !== "") {
		input = JSON.parse(pako.inflate(Base64.decode(raw), { to: "string" }));
	} else {
		input = { stack: [] };
	}
	editor.loaddata(input.stack || []);
	syncSaveTextareas();
}

function openEditor(opts) {
	opts = opts || {};
	document.getElementById("playercard").classList.add("hidden");
	document.getElementById("editor").classList.add("open");
	document.getElementById("app-header").style.display = "none";
	resizeLayout();
	bootRestored = true;
	saveSession({
		editorOpen: true,
		stacki: editor ? editor.stacki : 0,
		mode: editor ? editor.mode : "main"
	});
	if (!editor) return;
	if (editor.stack.length === 0) {
		seedDefaultEmblem(function() {
			if (!opts.preserveMode) editor.changemode("main");
			editor.changestacki(0);
			editor.draw();
		});
	} else {
		if (!opts.preserveMode) editor.changemode("main");
		editor.changestacki(Math.min(editor.stacki, editor.stack.length - 1));
		editor.buildLayerStrip();
		editor.draw();
	}
}

function closeEditor() {
	persistDraftNow();
	updateimgs(function() {
		document.getElementById("editor").classList.remove("open");
		document.getElementById("playercard").classList.remove("hidden");
		document.getElementById("app-header").style.display = "flex";
		var workspace = document.querySelector(".editor-workspace");
		if (workspace) workspace.style.transform = "";
		saveSession({ editorOpen: false, stacki: editor.stacki, mode: "main" });
	});
}

function resizeLayout() {
	var workspace = document.querySelector(".editor-workspace");
	if (!workspace) return;
	var editorEl = document.getElementById("editor");
	if (!editorEl || !editorEl.classList.contains("open")) {
		workspace.style.transform = "";
		return;
	}
	var availableW = window.innerWidth - 32;
	var availableH = window.innerHeight - 52 - 148;
	var scale = Math.min(1, availableW / 760, availableH / 420);
	workspace.style.transform = scale < 1 ? "scale(" + scale + ")" : "";
	workspace.style.transformOrigin = "top left";
}

function syncSaveTextareas() {
	var data = document.getElementById("datatext");
	var inline = document.getElementById("datatext-inline");
	if (data && inline) inline.value = data.value;
}

function saveAndSync() {
	savedata();
	syncSaveTextareas();
	setExportStatus("Design saved to code below");
}

function loadFromInline() {
	var inline = document.getElementById("datatext-inline");
	if (inline) document.getElementById("datatext").value = inline.value;
	loaddata();
}
