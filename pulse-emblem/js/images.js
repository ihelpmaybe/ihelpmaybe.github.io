function formatBytes(bytes) {
	if (bytes < 1024) return bytes + " B";
	return (bytes / 1024).toFixed(1) + " KB";
}

function loadImageFromDataUrl(dataUrl) {
	return new Promise(function(resolve, reject) {
		var img = new Image();
		img.onload = function() { resolve(img); };
		img.onerror = reject;
		img.src = dataUrl;
	});
}

function canvasToPngDataUrl(canvas, quality) {
	return canvas.toDataURL("image/png", quality);
}

function compressImageElement(img, maxDim, quality) {
	maxDim = maxDim || 512;
	quality = quality || 0.85;
	var w = img.naturalWidth || img.width;
	var h = img.naturalHeight || img.height;
	var scale = Math.min(1, maxDim / Math.max(w, h));
	var outW = Math.max(1, Math.round(w * scale));
	var outH = Math.max(1, Math.round(h * scale));
	var canvas = document.createElement("canvas");
	canvas.width = outW;
	canvas.height = outH;
	var ctx = canvas.getContext("2d");
	ctx.clearRect(0, 0, outW, outH);
	ctx.drawImage(img, 0, 0, outW, outH);
	return canvasToPngDataUrl(canvas, quality);
}

function rasterizeSvgText(svgText, maxDim) {
	return new Promise(function(resolve, reject) {
		var blob = new Blob([svgText], { type: "image/svg+xml" });
		var url = URL.createObjectURL(blob);
		var img = new Image();
		img.onload = function() {
			try {
				resolve(compressImageElement(img, maxDim || 512));
			} catch (err) {
				reject(err);
			} finally {
				URL.revokeObjectURL(url);
			}
		};
		img.onerror = function() {
			URL.revokeObjectURL(url);
			reject(new Error("Could not load SVG"));
		};
		img.src = url;
	});
}

function prepareImageFile(file, options) {
	options = options || {};
	var maxDim = options.maxDim || (CONFIG && CONFIG.uploadMaxDim) || 512;
	var quality = options.quality || 0.85;

	if (file.type === "image/svg+xml" || (file.name && file.name.toLowerCase().endsWith(".svg"))) {
		return file.text().then(function(text) {
			return rasterizeSvgText(text, maxDim);
		});
	}

	return new Promise(function(resolve, reject) {
		var reader = new FileReader();
		reader.onload = function(e) {
			loadImageFromDataUrl(e.target.result).then(function(img) {
				resolve(compressImageElement(img, maxDim, quality));
			}).catch(reject);
		};
		reader.onerror = reject;
		reader.readAsDataURL(file);
	});
}

function confirmLargeUpload(file) {
	var warnAt = (CONFIG && CONFIG.uploadWarnBytes) || 200000;
	if (file.size <= warnAt) return true;
	return confirm(
		"This file is " + formatBytes(file.size) + ".\n\n" +
		"Large images may not auto-save or share well. We'll compress it, but keep uploads under ~200 KB when possible.\n\nContinue?"
	);
}
