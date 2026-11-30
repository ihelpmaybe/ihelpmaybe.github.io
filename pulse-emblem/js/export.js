function formatBytes(bytes) {
	if (bytes < 1024) return bytes + " B";
	return (bytes / 1024).toFixed(1) + " KB";
}

function setExportStatus(msg) {
	var status = document.getElementById("export-status");
	if (status) status.textContent = msg;
}

function exportEmblemPng(size) {
	if (!editor) return;
	var exportCanvas = document.createElement("canvas");
	exportCanvas.width = size;
	exportCanvas.height = size;
	var ctx = exportCanvas.getContext("2d");
	ctx.imageSmoothingEnabled = true;
	ctx.drawImage(editor.canvas, 0, 0, size, size);
	exportCanvas.toBlob(function(blob) {
		var url = URL.createObjectURL(blob);
		var link = document.createElement("a");
		link.href = url;
		link.download = "pulse-emblem-" + size + "x" + size + ".png";
		link.click();
		URL.revokeObjectURL(url);
		setExportStatus("Exported " + size + "x" + size + " PNG (" + formatBytes(blob.size) + ")");
	}, "image/png");
}

function exportForMint() {
	if (!editor) return;
	savedata();
	var exportCanvas = document.createElement("canvas");
	exportCanvas.width = 512;
	exportCanvas.height = 512;
	var ctx = exportCanvas.getContext("2d");
	ctx.imageSmoothingEnabled = true;
	ctx.drawImage(editor.canvas, 0, 0, 512, 512);
	exportCanvas.toBlob(function(blob) {
		if (!blob) return;
		var pngUrl = URL.createObjectURL(blob);
		var pngLink = document.createElement("a");
		pngLink.href = pngUrl;
		pngLink.download = "pulse-emblem-512x512.png";
		pngLink.click();
		URL.revokeObjectURL(pngUrl);

		var stack = editor.stack.map(function(layer) {
			return {
				name: layer.name,
				custom: !!layer.customSrc,
				hue: layer.hue,
				saturation: layer.saturation,
				brightness: layer.brightness,
				alpha: layer.alpha,
				x: layer.x,
				y: layer.y,
				rotate: layer.rotate,
				scalex: layer.scalex,
				scaley: layer.scaley
			};
		});
		var meta = {
			name: CONFIG.name + " Emblem",
			description: "Created with Pulse Emblem Editor",
			image: "pulse-emblem-512x512.png",
			attributes: [
				{ trait_type: "Layers", value: stack.length }
			],
			properties: { layers: stack, saveCode: document.getElementById("datatext").value }
		};
		var metaBlob = new Blob([JSON.stringify(meta, null, 2)], { type: "application/json" });
		var metaUrl = URL.createObjectURL(metaBlob);
		var metaLink = document.createElement("a");
		metaLink.href = metaUrl;
		metaLink.download = "pulse-emblem-metadata.json";
		metaLink.click();
		URL.revokeObjectURL(metaUrl);
		setExportStatus("Mint pack: 512px PNG + metadata JSON (" + formatBytes(blob.size + metaBlob.size) + ")");
	}, "image/png");
}

function exportMetadataJson() {
	if (!editor) return;
	savedata();
	var stack = editor.stack.map(function(layer) {
		return {
			name: layer.name,
			custom: !!layer.customSrc,
			hue: layer.hue,
			saturation: layer.saturation,
			brightness: layer.brightness,
			alpha: layer.alpha,
			x: layer.x,
			y: layer.y,
			rotate: layer.rotate,
			scalex: layer.scalex,
			scaley: layer.scaley
		};
	});
	var meta = {
		name: CONFIG.name + " Emblem",
		description: "Created with Pulse Emblem Editor",
		image: "pulse-emblem-512x512.png",
		attributes: [
			{ trait_type: "Layers", value: stack.length }
		],
		properties: { layers: stack, saveCode: document.getElementById("datatext").value }
	};
	var blob = new Blob([JSON.stringify(meta, null, 2)], { type: "application/json" });
	var url = URL.createObjectURL(blob);
	var link = document.createElement("a");
	link.href = url;
	link.download = "pulse-emblem-metadata.json";
	link.click();
	URL.revokeObjectURL(url);
	setExportStatus("Metadata JSON exported (" + formatBytes(blob.size) + ")");
}

function copyShareLink() {
	savedata();
	var data = document.getElementById("datatext").value;
	var url = window.location.origin + window.location.pathname + "?load=" + encodeURIComponent(data);
	navigator.clipboard.writeText(url).then(function() {
		setExportStatus("Share link copied (" + formatBytes(new Blob([data]).size) + ")");
	}).catch(function() {
		setExportStatus("Link too long to copy — use Save / Load instead");
	});
}

function openDataModal() {
	savedata();
	document.getElementById("modal-datatext").value = document.getElementById("datatext").value;
	document.getElementById("data-modal").style.display = "flex";
}

function closeDataModal() {
	document.getElementById("data-modal").style.display = "none";
}

function importDataFile(input) {
	var file = input.files[0];
	if (!file) return;
	var reader = new FileReader();
	reader.onload = function(e) {
		document.getElementById("datatext").value = e.target.result.trim();
		document.getElementById("modal-datatext").value = e.target.result.trim();
		loaddata();
		closeDataModal();
	};
	reader.readAsText(file);
	input.value = "";
}

function filterEmblems(query) {
	query = query.toLowerCase().trim();
	var containers = document.querySelectorAll("#icons .container");
	containers.forEach(function(container) {
		var tiles = container.querySelectorAll(".shape-tile, .catalog-icon-wrap");
		if (tiles.length) {
			tiles.forEach(function(tile) {
				var img = tile.querySelector("img");
				var name = (img && img.name) || tile.dataset.shapeName || "";
				var match = !query || name.toLowerCase().indexOf(query) !== -1;
				tile.style.display = match ? "" : "none";
			});
			return;
		}
		var images = container.querySelectorAll("img");
		images.forEach(function(img) {
			var match = !query || (img.name && img.name.toLowerCase().indexOf(query) !== -1);
			img.style.display = match ? "" : "none";
		});
	});
}

var DELETED_SHAPES_KEY = "pulse-emblem-deleted";
var DELETE_UNDO_KEY = "pulse-emblem-delete-undo";
var deleteUndoStack = (function() {
	try {
		var raw = sessionStorage.getItem(DELETE_UNDO_KEY);
		return raw ? JSON.parse(raw) : [];
	} catch (err) {
		return [];
	}
})();

function loadDeletedShapes() {
	try {
		var raw = localStorage.getItem(DELETED_SHAPES_KEY);
		return raw ? new Set(JSON.parse(raw)) : new Set();
	} catch (err) {
		return new Set();
	}
}

function saveDeletedShapes(set) {
	localStorage.setItem(DELETED_SHAPES_KEY, JSON.stringify([...set]));
}

function saveDeleteUndo() {
	try {
		sessionStorage.setItem(DELETE_UNDO_KEY, JSON.stringify(deleteUndoStack.slice(-30)));
	} catch (err) { /* ignore */ }
}

function applyDeletedShapesToCatalog() {
	if (typeof emblemdata === "undefined" || !emblemdata) return;
	var deleted = loadDeletedShapes();
	if (!deleted.size) return;
	for (var cat in emblemdata) {
		if (!Array.isArray(emblemdata[cat]) || cat === "custom") continue;
		emblemdata[cat] = emblemdata[cat].filter(function(name) {
			return !deleted.has(name);
		});
	}
}

function findCatalogCategory(name) {
	if (typeof emblemdata === "undefined" || !emblemdata) return null;
	for (var cat in emblemdata) {
		if (!Array.isArray(emblemdata[cat]) || cat === "custom") continue;
		if (emblemdata[cat].indexOf(name) !== -1) return cat;
	}
	return null;
}

function permanentlyDeleteShape(name) {
	if (!name) return;
	var cat = null;
	if (typeof emblemdata !== "undefined" && emblemdata) {
		for (var c in emblemdata) {
			if (!Array.isArray(emblemdata[c]) || c === "custom") continue;
			if (emblemdata[c].indexOf(name) !== -1) {
				cat = c;
				break;
			}
		}
	}
	var deleted = loadDeletedShapes();
	deleted.add(name);
	saveDeletedShapes(deleted);
	deleteUndoStack.push({ name: name, cat: cat || "type" });
	saveDeleteUndo();

	if (typeof emblemdata !== "undefined" && emblemdata) {
		for (var key in emblemdata) {
			if (!Array.isArray(emblemdata[key]) || key === "custom") continue;
			emblemdata[key] = emblemdata[key].filter(function(n) {
				return n !== name;
			});
		}
	}

	document.querySelectorAll(".shape-tile").forEach(function(tile) {
		if (tile.dataset.shapeName === name) tile.remove();
	});

	if (typeof editor !== "undefined" && editor && editor.icons) {
		delete editor.icons[name];
	}
	updateDeletedExportUi();
}

function restoreDeletedShape(name, catHint) {
	if (!name) return false;
	var deleted = loadDeletedShapes();
	if (!deleted.has(name) && !(typeof emblemdata !== "undefined" && emblemdata && catHint && !(emblemdata[catHint] || []).includes(name))) {
		// still try reinsert
	}
	deleted.delete(name);
	saveDeletedShapes(deleted);

	var cat = catHint || "type";
	if (typeof emblemdata !== "undefined" && emblemdata) {
		if (!emblemdata[cat]) emblemdata[cat] = [];
		if (emblemdata[cat].indexOf(name) === -1) {
			// put letter glyphs back near peers when possible
			var insertAt = emblemdata[cat].length;
			var peer = name.replace(/C$/, "B").replace(/c$/, "b");
			var peerIdx = emblemdata[cat].indexOf(peer);
			if (peerIdx !== -1) insertAt = peerIdx + 1;
			emblemdata[cat].splice(insertAt, 0, name);
		}
	}

	if (typeof editor !== "undefined" && editor) {
		if (editor.loadedTabs && editor.loadedTabs[cat]) {
			editor.loadedTabs[cat] = false;
			var container = document.getElementById(cat);
			if (container) container.innerHTML = "";
		}
		if (editor.category === cat) {
			editor.loadTab(cat);
			document.getElementById(cat).style.display = "";
		}
	}
	updateDeletedExportUi();
	return true;
}

function undoLastShapeDelete() {
	var last = deleteUndoStack.pop();
	saveDeleteUndo();
	if (!last) {
		// common accident: letter C in TYPE
		restoreDeletedShape("Type Bold C", "type");
		restoreDeletedShape("Letter C", "type");
		alert("Restored letter C. Hard refresh if it still looks missing.");
		updateDeletedExportUi();
		return;
	}
	restoreDeletedShape(last.name, last.cat);
	updateDeletedExportUi();
}

function restoreLetterC() {
	var names = [
		"Letter C",
		"Type Bold C",
		"Type Outline C",
		"Type Block C",
		"Type Heavy C",
		"Type Italic C",
		"Type Mono C",
		"Type Narrow C",
		"Type Round C",
		"Type Serif C",
		"Type Stencil C",
		"Type Thin C",
		"Type Poster C",
		"Type Ultra C",
		"Type Wide C",
		"Type Circle C",
	];
	names.forEach(function(n) {
		restoreDeletedShape(n, "type");
	});
	deleteUndoStack = deleteUndoStack.filter(function(e) {
		return names.indexOf(e.name) === -1;
	});
	saveDeleteUndo();
	updateDeletedExportUi();
	alert("Letter C restored. Open TYPE again if needed.");
}

function getDeletedShapesList() {
	return [...loadDeletedShapes()].sort();
}

function updateDeletedExportUi() {
	var el = document.getElementById("deleted-export-count");
	var n = loadDeletedShapes().size;
	if (el) el.textContent = n ? n + " deleted" : "";
	var btn = document.getElementById("deleted-export-btn");
	if (btn) btn.hidden = n === 0;
	var undo = document.getElementById("deleted-undo-btn");
	if (undo) undo.hidden = deleteUndoStack.length === 0 && n === 0;
}

function downloadDeletedShapesJson() {
	shareDeletedShapesWithAgent();
}

function shareDeletedShapesWithAgent() {
	var list = getDeletedShapesList();
	if (!list.length) {
		alert("No deletes yet. Click the red × on shapes you want gone first.");
		return;
	}
	var payload = JSON.stringify({ delete: list, count: list.length }, null, 2);
	navigator.clipboard.writeText(payload).then(
		function() {
			alert(
				"Copied " +
					list.length +
					" deleted shapes.\n\nPaste into the Cursor chat (Ctrl+V) and say \"lock in\"."
			);
		},
		function() {
			prompt("Copy all of this, paste it in Cursor chat, say lock in:", payload);
		}
	);
}

// Fix accidental Type Bold C / Letter C deletes on boot
(function restoreAccidentalLetterC() {
	try {
		var deleted = loadDeletedShapes();
		var fix = ["Type Bold C", "Letter C"];
		var changed = false;
		fix.forEach(function(n) {
			if (deleted.has(n)) {
				deleted.delete(n);
				changed = true;
			}
		});
		if (changed) saveDeletedShapes(deleted);
	} catch (err) { /* ignore */ }
})();

document.addEventListener("DOMContentLoaded", updateDeletedExportUi);
window.addEventListener("load", updateDeletedExportUi);
