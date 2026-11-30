function editorClass() {
	const self = this;
	
	self.draw = function() {
		self.ctx.setTransform(1, 0,0, 1, 0,0); //for the clear
		self.ctx.clearRect(0, 0, self.canvas.width, self.canvas.height);
	
		for(var i = 0; i < self.stack.length; i++) {
			const c = self.stack[i];
			if(!c || !c.canvas) continue;
			self.ctx.drawImage(c.canvas, 0, 0);
		}
		if (typeof schedulePersistDraft === "function") schedulePersistDraft();
	}
	
	self.sliderbgchange = function() {
		const current = self.stack[self.stacki];
		self.createfilter(current.hue, current.saturation, current.brightness, current.alpha); //for previews
		const hue = current.hue * 360;
		const saturation = current.saturation * 100;
		document.getElementById("slider-saturation").style.background = "linear-gradient(to right, hsl(0, 0%, " + current.brightness*100 + "%), hsl(" + hue + ", 100%, 50%))";
		document.getElementById("slider-brightness").style.background = "linear-gradient(to right, rgba(0,0,0,1), hsl(" + hue + ", " + saturation + "%, " + ( 50 + (1-current.saturation) * 50 ) + "%))";
		document.getElementById("slider-alpha").style.background = "linear-gradient(to right, rgba(0,0,0,0), hsl(" + hue + ", " + saturation + "%, 50%))";
		self.alterstackcanvas();
		self.draw();
	}
	
	self.colourboxchanged = function(hex) {
		if(hex.length !== 9) return;
		if(hex[0] !== "#") return;
		var r = parseInt(hex.substring(1,3), 16);
		var g = parseInt(hex.substring(3,5), 16);
		var b = parseInt(hex.substring(5,7), 16);
		var a = parseInt(hex.substring(7,9), 16);
		
		if(isNaN(r) || isNaN(g) || isNaN(b) || isNaN(a)) return;
		r /= 255, g /= 255, b /= 255, a /= 255;

		var max = Math.max(r, g, b), min = Math.min(r, g, b);
		var h, s, v = max;

		var d = max - min;
		s = max == 0 ? 0 : d / max;

		if (max == min) {
			h = 0; //greyscale
		} else {
			switch (max) {
				case r: h = (g - b) / d + (g < b ? 6 : 0); break;
				case g: h = (b - r) / d + 2; break;
				case b: h = (r - g) / d + 4; break;
			}

			h /= 6;
		}
		
		const c = self.stack[self.stacki];
		c.hue = h;
		c.saturation = s;
		c.brightness = v;
		c.alpha = a;
		self.sliderbgchange();
	}
	
	self.loadedTabs = {};
	if (typeof applyDeletedShapesToCatalog === "function") applyDeletedShapesToCatalog();
	self.totalEmblems = 0;
	for (var tab in emblemdata) {
		if (Array.isArray(emblemdata[tab])) self.totalEmblems += emblemdata[tab].length;
	}

	self.modePanels = { picker: "picker", main: "panel-main", layer: "layer" };
	self.svgDefs = document.getElementById("svg-filters");
	self.svgNS = "http://www.w3.org/2000/svg";

	self.ensureSvgFilter = function(i) {
		if (document.getElementById("filter-" + i)) return;
		var filter = document.createElementNS(self.svgNS, "filter");
		filter.id = "filter-" + i;
		var matrix = document.createElementNS(self.svgNS, "feColorMatrix");
		matrix.id = "matrix-" + i;
		matrix.setAttribute("in", "SourceGraphic");
		matrix.setAttribute("type", "matrix");
		matrix.setAttribute("values", "1 0 0 0 0\n0 1 0 0 0\n0 0 1 0 0\n0 0 0 1 0");
		filter.appendChild(matrix);
		self.svgDefs.appendChild(filter);
	};

	self.createLayerData = function(icon, name, customSrc) {
		var layer = {
			name: name,
			img: icon,
			x: 150,
			y: 150,
			rotate: 0,
			hue: 0,
			saturation: 1,
			brightness: 1,
			alpha: 1,
			scalex: 1.15,
			scaley: 1.15
		};
		if (customSrc) layer.customSrc = customSrc;
		return layer;
	};

	self.buildLayerStrip = function() {
		var contain = document.getElementById("preview-contain");
		var addBtn = document.getElementById("layer-add");
		contain.querySelectorAll(".layer-preview").forEach(function(el) { el.remove(); });

		for (var i = 0; i < self.stack.length; i++) {
			self.ensureSvgFilter(i);
			var div = document.createElement("div");
			div.id = "layer-" + i;
			div.className = "layer-preview" + (i === self.stacki ? " selected" : "");
			(function(idx) {
				div.onclick = function() { self.selectpreview(idx); };
			})(i);
			var img = document.createElement("img");
			img.id = "layer-img-" + i;
			img.style.filter = "url(#filter-" + i + ")";
			img.src = (self.stack[i] && self.stack[i].img) ? self.stack[i].img.src : "img/empty.png";
			var label = document.createElement("div");
			label.className = "layername";
			label.textContent = "Layer " + (i + 1);
			div.appendChild(img);
			div.appendChild(label);
			contain.insertBefore(div, addBtn);
		}

		if (addBtn) {
			addBtn.style.display = self.canAddLayer() ? "flex" : "none";
		}
	};

	self.maxLayers = CONFIG.maxLayers || 32;

	self.canAddLayer = function() {
		return self.stack.length < self.maxLayers;
	};

	self.rebuildAllLayers = function() {
		self.svgDefs.innerHTML = "";
		var saved = self.stacki;
		for (var i = 0; i < self.stack.length; i++) {
			self.ensureSvgFilter(i);
			if (!self.stack[i]) continue;
			self.stacki = i;
			self.createfilter(self.stack[i].hue, self.stack[i].saturation, self.stack[i].brightness, self.stack[i].alpha);
			self.generatestackcanvas();
		}
		self.stacki = saved;
		self.buildLayerStrip();
	};

	self.getEmptyIcon = function() {
		if (!self._emptyIcon) {
			self._emptyIcon = new Image();
			self._emptyIcon.src = "img/empty.png";
			self._emptyIcon.name = "Empty";
		}
		return self._emptyIcon;
	};

	self.addLayer = function(ev) {
		if (ev) {
			if (ev.preventDefault) ev.preventDefault();
			if (ev.stopPropagation) ev.stopPropagation();
		}
		if (!self.canAddLayer()) {
			alert("Maximum " + self.maxLayers + " layers reached.");
			return;
		}
		var layer = self.createLayerData(self.getEmptyIcon(), "Empty");
		layer._awaitingShape = true;
		self.stack.push(layer);
		self.stacki = self.stack.length - 1;
		self.pendingNewLayer = true;
		self.ensureSvgFilter(self.stacki);
		self.buildLayerStrip();
		self.changestacki(self.stacki);
		self.getusedlayers();
		self.changemode("picker");
	};

	self.removeLayer = function() {
		if (self.stack.length <= 1) {
			alert("Keep at least one layer.");
			return;
		}
		if (!confirm("Remove this layer?")) return;
		self.stack.splice(self.stacki, 1);
		if (self.stacki >= self.stack.length) self.stacki = self.stack.length - 1;
		self.rebuildAllLayers();
		self.changestacki(self.stacki);
		self.draw();
		self.getusedlayers();
	};

	self.cloneLayerData = function(src) {
		var copy = JSON.parse(JSON.stringify(src));
		delete copy.canvas;
		delete copy.ctx;
		delete copy._awaitingShape;
		copy.img = src.img;
		if (src.customSrc) copy.customSrc = src.customSrc;
		else delete copy.customSrc;
		return copy;
	};

	self.duplicateLayer = function() {
		var src = self.stack[self.stacki];
		if (!src || src._awaitingShape) {
			alert("Pick a shape for this layer first.");
			return;
		}
		if (!self.canAddLayer()) {
			alert("Maximum " + self.maxLayers + " layers reached.");
			return;
		}
		var copy = self.cloneLayerData(src);
		self.stack.splice(self.stacki + 1, 0, copy);
		self.stacki = self.stacki + 1;
		self.rebuildAllLayers();
		self.changestacki(self.stacki);
		self.draw();
		self.getusedlayers();
	};

	self.assignIconToLayer = function(icon, name, customSrc) {
		var fillingPlaceholder = self.pendingNewLayer && self.stack[self.stacki] && self.stack[self.stacki]._awaitingShape;
		var isNew = self.stacki >= self.stack.length;
		if (isNew && !fillingPlaceholder && !self.canAddLayer()) {
			alert("Maximum " + self.maxLayers + " layers reached.");
			self.pendingNewLayer = false;
			self.stacki = Math.max(0, self.stack.length - 1);
			self.changemode("main");
			return;
		}
		if (fillingPlaceholder) {
			self.stack[self.stacki].name = name;
			self.stack[self.stacki].img = icon;
			if (customSrc) self.stack[self.stacki].customSrc = customSrc;
			else delete self.stack[self.stacki].customSrc;
			delete self.stack[self.stacki]._awaitingShape;
		} else if (isNew) {
			self.stack.push(self.createLayerData(icon, name, customSrc));
			self.stacki = self.stack.length - 1;
		} else {
			self.stack[self.stacki].name = name;
			self.stack[self.stacki].img = icon;
			if (customSrc) self.stack[self.stacki].customSrc = customSrc;
			else delete self.stack[self.stacki].customSrc;
		}
		self.pendingNewLayer = false;
		self.ensureSvgFilter(self.stacki);
		self.generatestackcanvas();
		self.buildLayerStrip();
		self.changestacki(self.stacki);
		document.getElementById("layer-img-" + self.stacki).src = icon.src;
		self.getusedlayers();
		self.draw();
	};

	self.ensureIcon = function(name, callback) {
		var finished = false;
		function done(img) {
			if (finished) return;
			finished = true;
			callback(img);
		}
		if (self.icons[name] && self.icons[name].complete && self.icons[name].naturalWidth > 0) {
			done(self.icons[name]);
			return;
		}
		if (self.catalogSrc && self.catalogSrc[name]) {
			var catalogImg = new Image();
			catalogImg.name = name;
			catalogImg.onload = function() { done(catalogImg); };
			catalogImg.onerror = function() { done(catalogImg); };
			catalogImg.src = self.catalogSrc[name];
			self.icons[name] = catalogImg;
			return;
		}
		if (!self.icons[name]) {
			var img = new Image();
			img.name = name;
			img.onload = function() { done(img); };
			img.onerror = function() {
				console.warn("Emblem image failed to load:", name);
				done(img);
			};
			self.icons[name] = img;
			img.src = "emblems/" + encodeURIComponent(name) + ".png";
			return;
		}
		if (self.icons[name].complete) {
			done(self.icons[name]);
		} else {
			self.icons[name].onload = function() { done(self.icons[name]); };
			self.icons[name].onerror = function() { done(self.icons[name]); };
		}
	};

	self.resolveLayerImage = function(layer, callback) {
		if (layer.customSrc) {
			var img = new Image();
			img.name = layer.name || "Custom";
			img.onload = function() { callback(img); };
			img.src = layer.customSrc;
			return;
		}
		self.ensureIcon(layer.name, callback);
	};

	self.setCustomImage = function(dataUrl, label) {
		var img = new Image();
		img.name = label || "Custom";
		img.onload = function() {
			self.assignIconToLayer(img, img.name, dataUrl);
			document.getElementById("nametext").innerText = img.name;
			document.getElementById("littleicon").src = img.src;
			self.changemode("layer");
		};
		img.src = dataUrl;
	};

	self.catalogSrc = {};
	initCatalogForEditor(self);

	self.preloadEmblems = function(callback) {
		var done = 0;
		var total = self.totalEmblems;
		var progress = document.getElementById("boot-progress");

		function tick() {
			done++;
			if (progress) progress.textContent = "Loading shapes: " + done + " / " + total;
			if (done >= total) {
				for (var tab in emblemdata) self.loadTab(tab);
				callback();
			}
		}

		for (var tab in emblemdata) {
			if (!Array.isArray(emblemdata[tab])) continue;
			for (var i = 0; i < emblemdata[tab].length; i++) {
				var key = emblemdata[tab][i];
				if (self.icons[key]) {
					tick();
					continue;
				}
				var img = new Image();
				img.name = key;
				img.onload = tick;
				img.onerror = tick;
				img.src = "emblems/" + encodeURIComponent(key) + ".png";
				self.icons[key] = img;
			}
		}

		if (total === 0) callback();
	};

	self.loadTab = function(category) {
		if (self.loadedTabs[category]) return;
		if (!emblemdata || !emblemdata[category]) return;
		var container = document.getElementById(category);
		if (!container) return;
		self.loadedTabs[category] = true;

		if (category === "custom" && emblemdata.custom.length === 0) {
			container.innerHTML = '<p class="catalog-empty">No patterns yet. Click <strong>Add Pattern</strong> to upload one to your catalog.</p>';
			return;
		}

		for (var i = 0, e = emblemdata[category].length; i < e; i++) {
			var key = emblemdata[category][i];
			if (!self.icons[key]) {
				self.icons[key] = new Image();
				self.icons[key].name = key;
				if (self.catalogSrc && self.catalogSrc[key]) {
					self.icons[key].src = self.catalogSrc[key];
				} else {
					self.icons[key].src = "emblems/" + encodeURIComponent(key) + ".png";
				}
			}
			self.icons[key].onmouseover = self.emblempreview;
			self.icons[key].onclick = (function(keyName) {
				return function() {
					var icon = self.icons[keyName];
					var src = self.catalogSrc && self.catalogSrc[keyName];
					self.assignIconToLayer(icon, keyName, src);
					self.changemode("layer");
				};
			})(key);

			if (category === "custom") {
				var wrap = document.createElement("div");
				wrap.className = "catalog-icon-wrap";
				wrap.appendChild(self.icons[key]);
				var del = document.createElement("button");
				del.type = "button";
				del.className = "catalog-delete";
				del.title = "Remove from catalog";
				del.textContent = "×";
				(function(patternName) {
					del.onclick = function(ev) {
						ev.stopPropagation();
						removePattern(patternName);
					};
				})(key);
				wrap.appendChild(del);
				container.appendChild(wrap);
			} else {
				var tile = document.createElement("div");
				tile.className = "shape-tile";
				tile.dataset.shapeName = key;
				tile.appendChild(self.icons[key]);
				var xbtn = document.createElement("button");
				xbtn.type = "button";
				xbtn.className = "shape-delete";
				xbtn.title = "Delete forever from catalog";
				xbtn.setAttribute("aria-label", "Delete " + key);
				xbtn.textContent = "×";
				(function(shapeName) {
					xbtn.onclick = function(ev) {
						ev.preventDefault();
						ev.stopPropagation();
						permanentlyDeleteShape(shapeName);
					};
				})(key);
				tile.appendChild(xbtn);
				container.appendChild(tile);
			}
		}
	};

	self.refreshCustomCatalog = function() {
		self.loadedTabs.custom = false;
		var container = document.getElementById("custom");
		if (container) container.innerHTML = "";
		for (var i = 0; i < customCatalog.length; i++) {
			registerCatalogIcon(self, customCatalog[i]);
		}
		if (self.category === "custom") self.loadTab("custom");
	};

	self.savePickerScroll = function() {
		var el = document.getElementById(self.category);
		if (el) self.pickerScroll[self.category] = el.scrollTop;
		self.lastPickerCategory = self.category;
	};

	self.restorePickerScroll = function(category) {
		var el = document.getElementById(category);
		if (!el) return;
		var y = self.pickerScroll[category] || 0;
		el.scrollTop = y;
		requestAnimationFrame(function() {
			el.scrollTop = y;
			requestAnimationFrame(function() {
				el.scrollTop = y;
			});
		});
	};

	self.changetab = function(category, opts) {
		opts = opts || {};
		var prev = self.category;
		if (prev && prev !== category) {
			var prevEl = document.getElementById(prev);
			if (prevEl) self.pickerScroll[prev] = prevEl.scrollTop;
			if (prevEl) prevEl.style.display = "none";
			var prevTab = document.getElementById("tab-" + prev);
			if (prevTab) prevTab.className = "deselected";
		}
		self.category = category;
		self.lastPickerCategory = category;
		self.loadTab(category);
		var el = document.getElementById(self.category);
		if (el) {
			el.style.display = "";
			if (!el._pickerScrollBound) {
				el._pickerScrollBound = true;
				el.addEventListener("scroll", function() {
					self.pickerScroll[self.category] = el.scrollTop;
				}, { passive: true });
			}
		}
		var tab = document.getElementById("tab-" + self.category);
		if (tab) tab.className = "selected";
		if (opts.resetScroll) {
			self.pickerScroll[category] = 0;
			if (el) el.scrollTop = 0;
		} else {
			self.restorePickerScroll(category);
		}
	};
	
	self.reloadsliders = function() {
		["hue", "saturation", "brightness", "alpha"].forEach(function(i) {
			document.getElementById("slider-" + i).value = self.stack[self.stacki][i];
		});
			
		self.sliderbgchange();
	}
	
	self.getusedlayers = function() {
		document.getElementById("usedlayers-num").innerText = self.stack.length;
		var maxEl = document.getElementById("usedlayers-max");
		if (maxEl) maxEl.textContent = self.maxLayers;
	};
	
	self.changemode = function(mode) {
		var previousMode = self.mode;
		if (previousMode === "picker" && mode !== "picker") {
			self.savePickerScroll();
		}

		document.getElementById(self.modePanels[self.mode]).style.display = "none";
		self.mode = mode;
		self.clipboard = null;
		document.getElementById("clipboard").style.display = "none";
		var panel = document.getElementById(self.modePanels[self.mode]);
		panel.style.display = (mode === "picker" || mode === "layer") ? "block" : "";
		document.getElementById("status").innerText = {picker: "CHOOSE SHAPE", main: "LAYER EDITOR", layer: "EDIT LAYER"}[self.mode];
		
		var i;
		if(mode === "main") {
			self.changestacki(self.stacki);
			document.getElementById("previews").className = "previews-main";
			self.stackbackup = null;
		} else {
			i = self.stack[self.stacki];
			if(i) {
				self.stackbackup = {};
				for(var dkey in i) self.stackbackup[dkey] = i[dkey];
			} else {
				self.stackbackup = null;
			}
		}
		
		if(mode === "picker") {
			var resume = self.lastPickerCategory || self.category || "type";
			if (!emblemdata || !emblemdata[resume]) resume = "type";
			self.changetab(resume);
			document.getElementById("usedlayers").style.display = "none";
			document.getElementById("prompt-left").innerHTML = '<span class="hover" onclick="editor.keyfuncs({key: \'escape\', override: true})"><span class="controls-highlight">ESC</span> Back</span>';
			document.getElementById("prompt-right").innerHTML = '';
		} else {
			self.getusedlayers();
			document.getElementById("previews").style.visibility = "inherit";
			document.getElementById("usedlayers").style.display = "";
		}
		
		if(mode === "layer") {
			self.canvas.onmousedown = self.canvasmdown;
			document.onwheel = function(e) {
				const direction = (e.deltaY < 0) ? +1 : -1; //up is bigger
				self.stack[self.stacki].scalex += 0.025 * direction;
				self.stack[self.stacki].scaley += 0.025 * direction;
				self.alterstackcanvas();
				self.draw();
			}
			
			self.canvas.style.borderColor = "var(--color-primary)";
			self.canvas.style.backgroundImage = "linear-gradient(rgba(255, 255, 255, 0.4) 2px, transparent 2px), linear-gradient(90deg, rgba(255, 255, 255, 0.4) 2px, transparent 2px), linear-gradient(rgba(255, 255, 255, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.3) 1px, transparent 1px)";
			self.reloadsliders();
			document.getElementById("prompt-left").innerHTML = '<span class="hover" onclick="editor.keyfuncs({key: \'enter\'})"><span class="controls-highlight">ENTER</span> Confirm</span> &nbsp; <span class="hover" onclick="editor.keyfuncs({key: \'escape\', override: true})"><span class="controls-highlight">ESC</span> Back</span>';
			document.getElementById("prompt-right").innerHTML = "";
			document.getElementById("previews").className = "previews-layer";
		} else {
			self.canvas.onmousedown = null;
			document.onwheel = null;
			self.canvas.style.borderColor = "var(--color-border)";
			self.canvas.style.backgroundImage = "";
		}
		if (typeof schedulePersistDraft === "function") schedulePersistDraft();
	};
	
	self.createfilter = function(h, s, v, a) {
		var r, g, b, i, f, p, q, t;
		i = Math.floor(h * 6);
		f = h * 6 - i;
		p = v * (1 - s);
		q = v * (1 - f * s);
		t = v * (1 - (1 - f) * s);
		switch (i % 6) {
			case 0: r = v, g = t, b = p; break;
			case 1: r = q, g = v, b = p; break;
			case 2: r = p, g = v, b = t; break;
			case 3: r = p, g = q, b = v; break;
			case 4: r = t, g = p, b = v; break;
			case 5: r = v, g = p, b = q; break;
		}
		
		const format = function(num) {
			num = Math.round(num * 255).toString(16).toUpperCase();
			return (num.length < 2) ? "0" + num : num;
		}
		
		document.getElementById("colourbox").value = "#" + format(r) + format(g) + format(b) + format(a);
		document.getElementById("matrix-" + self.stacki).setAttribute("values", r + " 0 0 0 0\n0 " + g + " 0 0 0\n0 0 "+ b + " 0 0\n0 0 0 " + a + " 0");
	}
	
	self.canvasmdown = function(e) {
		e.preventDefault();
		document.onmousemove = self.canvasmmove;
		document.onmouseup = (function(e) {self.canvas.buttons[(e.which === 1) ? "left" : "right"] = false; 
											if(!self.canvas.buttons.left && !self.canvas.buttons.right) document.onmousemove = null;});
		self.canvas.lastx = e.clientX;
		self.canvas.lasty = e.clientY;
		self.canvas.buttons[(e.which === 1) ? "left" : "right"] = true;
	}
	
	self.canvasmmove = function(e) {
		if(self.canvas.buttons.left && self.canvas.buttons.right) {
			self.stack[self.stacki].scalex += (e.clientX - self.canvas.lastx)/250;
			self.stack[self.stacki].scaley += (e.clientY - self.canvas.lasty)/250;
		} else if(self.canvas.buttons.left) {
			self.stack[self.stacki].x += e.clientX - self.canvas.lastx;
			self.stack[self.stacki].y += e.clientY - self.canvas.lasty;
		} else if(self.canvas.buttons.right) {
			self.stack[self.stacki].rotate = (self.stack[self.stacki].rotate + (e.clientX - self.canvas.lastx)/1.70)%360;
		} else {
			document.onmousemove = null;
			return;
		}
		
		self.canvas.lastx = e.clientX;
		self.canvas.lasty = e.clientY;
		self.alterstackcanvas();
		self.draw();
	}
	
	self.selectpreview = function(id) {
		if (id < 0 || id >= self.stack.length) return;
		self.changestacki(id);
		if (self.stack[self.stacki] && self.stack[self.stacki]._awaitingShape) {
			self.pendingNewLayer = true;
			self.changemode("picker");
		} else if (self.stack[self.stacki]) {
			self.pendingNewLayer = false;
			self.changemode("layer");
		} else {
			self.pendingNewLayer = true;
			self.changemode("picker");
		}
	};

	self.editLayer = function() {
		if (!self.stack[self.stacki]) return;
		self.changemode("layer");
	};
	
	self.selectedemblemchange = function() {
		if(self.stack[self.stacki]) {
			document.getElementById("prompt-left").innerHTML = '<span class="hover" onclick="editor.editLayer()"><span class="controls-highlight">CLICK LAYER</span> to edit</span> &nbsp; <span class="hover" onclick="editor.duplicateLayer()"><span class="controls-highlight">B</span> Duplicate</span> &nbsp; <span class="hover" onclick="editor.keyfuncs({key: \'c\'})"><span class="controls-highlight">C</span> Copy</span> &nbsp; <span class="hover" onclick="editor.keyfuncs({key: \'x\'})"><span class="controls-highlight">X</span> Remove</span> &nbsp; <span class="hover" onclick="editor.keyfuncs({key: \'e\'})"><span class="controls-highlight">E</span> Change Shape</span> &nbsp; <span class="hover" onclick="editor.keyfuncs({key: \'escape\', override: true})"><span class="controls-highlight">ESC</span> Back</span>';
			document.getElementById("prompt-right").innerHTML = "";
		} else {
			document.getElementById("prompt-left").innerHTML = '<span class="hover" onclick="editor.keyfuncs({key: \'enter\'})"><span class="controls-highlight">ENTER</span> Choose emblem</span> &nbsp; <span class="hover" onclick="editor.keyfuncs({key: \'escape\', override: true})"><span class="controls-highlight">ESC</span> Back</span>';
			document.getElementById("prompt-right").innerHTML = '';
		}
	}
	
	self.changestacki = function(index) {
		if (index < 0 || index >= self.stack.length) return;
		var prev = document.getElementById("layer-" + self.stacki);
		if (prev) prev.className = "layer-preview";
		self.stacki = index;
		var newpreview = document.getElementById("layer-" + self.stacki);
		if (newpreview) {
			newpreview.className = "layer-preview selected";
			document.getElementById("previews").scrollLeft = newpreview.offsetLeft;
		}
		if(self.mode === "main") self.selectedemblemchange();
		if (typeof schedulePersistDraft === "function") schedulePersistDraft();
	};
	
	self.movelayer = function(index) {
		var j = self.stacki + index;
		if (j < 0 || j >= self.stack.length) return;
		var tmp = self.stack[j];
		self.stack[j] = self.stack[self.stacki];
		self.stack[self.stacki] = tmp;
		self.stacki = j;
		self.rebuildAllLayers();
		self.changestacki(self.stacki);
		self.draw();
	};
	
	self.keyfuncs = function(e) {
		if(!document.getElementById("editor").classList.contains("open")) return;
		const key = e.key.toLowerCase();
		switch(self.mode) {
			case "picker":
				switch(key) {
					case "escape": {
						if (self.pendingNewLayer) {
							self.pendingNewLayer = false;
							var awaiting = self.stack[self.stacki] && self.stack[self.stacki]._awaitingShape;
							if (awaiting) {
								self.stack.splice(self.stacki, 1);
								if (self.stacki >= self.stack.length) self.stacki = Math.max(0, self.stack.length - 1);
								self.rebuildAllLayers();
							} else {
								self.stacki = Math.max(0, self.stack.length - 1);
							}
							self.buildLayerStrip();
							self.getusedlayers();
						} else if (e.override && self.stackbackup && self.stack[self.stacki]) {
							for (var dkey in self.stackbackup) self.stack[self.stacki][dkey] = self.stackbackup[dkey];
						}
						self.draw();
						self.changemode("main");
						break;
					}
				}
				break;
			case "layer":
				switch(key) {
					case "d": //move layer right
						self.movelayer(+1);
						break;
					case "a": //move layer left
						self.movelayer(-1);
						break;
					case "enter":
					case "escape":
						self.changemode("main");
						break;
					case "f":
						self.stack[self.stacki].scalex *= -1;
						self.alterstackcanvas();
						self.draw();
						break
					case "u":
						if(confirm("Undo changes?")) {
							for(var dkey in self.stackbackup) self.stack[self.stacki][dkey] = self.stackbackup[dkey];
							self.reloadsliders();
							self.alterstackcanvas();
							self.draw();
						}
						break;
					case "e":
						if (self.stack[self.stacki]) self.changemode("picker");
						break;
					case "b":
						self.duplicateLayer();
						break;
				}
				break;
				
			case "main":
				switch(key) {
					case "enter":
						self.editLayer();
						break;
					case "x":
						self.removeLayer();
						break;
					case "e":
						if(self.stack[self.stacki]) self.changemode("picker");
						break;
					case "c":
						if(!self.stack[self.stacki]) return;
						self.clipboard = self.stacki;
						const img = document.getElementById("clipboard-img");
						img.src = self.stack[self.clipboard].img.src;
						img.style.filter = "url(#filter-" + self.clipboard + ")";
						document.getElementById("clipboard").style.display = "";
						break;
			case "escape":
				if(e.override) closeEditor();
				break;
					case "v": {
						if (self.clipboard === null) return;
						var src = self.stack[self.clipboard];
						if (!src) return;
						self.stack[self.stacki] = self.cloneLayerData(src);
						self.rebuildAllLayers();
						self.changestacki(self.stacki);
						self.getusedlayers();
						self.draw();
						break;
					}
					case "b":
						self.duplicateLayer();
						break;
				}
				break;
		}
	}
	
	document.oncontextmenu = (function(e) {e.preventDefault()});
	document.onkeypress = self.keyfuncs;
	document.onkeydown = (function(e) {if(e.key === "Escape") self.keyfuncs({key: "escape", override: true});}); //for Chrome, but Firefox will trigger this too...
	self.canvas = document.getElementById("canvas");
	self.canvas.buttons = {};
	self.ctx = self.canvas.getContext("2d");
	
	self.category = "type";
	self.lastPickerCategory = "type";
	self.pickerScroll = {};
	self.stack = [];
	self.stacki = 0;
	self.stackbackup = null;
	self.icons = {};
	self.mode = "picker";
	self.clipboard = null;
	self.pendingNewLayer = false;

	self.generatestackcanvas = function() {
		if (!self.stack[self.stacki]) return;
		const canvas = document.createElement("canvas");
		canvas.width = self.canvas.width;
		canvas.height = self.canvas.height;
		self.stack[self.stacki].canvas = canvas;
		self.stack[self.stacki].ctx = canvas.getContext("2d");
		self.alterstackcanvas();
	}
	
	self.alterstackcanvas = function() {
		const c = self.stack[self.stacki];
		if (!c || !c.img || !c.ctx || !c.img.naturalWidth) return;
		c.ctx.setTransform(1, 0,0, 1, 0,0); //for the clear
		c.ctx.clearRect(0, 0, c.canvas.width, c.canvas.height);
		c.ctx.filter = "url(#filter-" + self.stacki + ")";
		c.ctx.setTransform(1, 0,0, 1, c.x, c.y);
		c.ctx.rotate(c.rotate * Math.PI / 180);
		c.ctx.scale(c.scalex, c.scaley);
		c.ctx.drawImage(c.img, -128, -128);
	}
	
	self.emblempreview = function(e) {
		document.getElementById("nametext").innerText = e.target.name;
		document.getElementById("littleicon").src = e.target.src;
		if (self.stack[self.stacki]) {
			self.stack[self.stacki].name = e.target.name;
			self.stack[self.stacki].img = self.icons[e.target.name];
			delete self.stack[self.stacki].customSrc;
			self.alterstackcanvas();
			document.getElementById("layer-img-" + self.stacki).src = e.target.src;
			self.draw();
		}
	};
	
	self.loaddata = function(stack) {
		self.stack = [];
		self.svgDefs.innerHTML = "";

		var pending = stack.length;
		if (pending === 0) {
			if (typeof seedDefaultEmblem === "function") {
				seedDefaultEmblem(function() {
					self.changemode("main");
					self.draw();
					updateimgs();
					if (typeof restoreSessionAfterLoad === "function") restoreSessionAfterLoad();
					if (typeof persistDraft === "function") persistDraft();
				});
				return;
			}
			self.stacki = 0;
			self.buildLayerStrip();
			self.changemode("main");
			self.draw();
			updateimgs();
			if (typeof restoreSessionAfterLoad === "function") restoreSessionAfterLoad();
			if (typeof persistDraft === "function") persistDraft();
			return;
		}

		self.stack = stack.slice();
		self.rebuildAllLayers();

		for (var i = 0; i < stack.length; i++) {
			(function(index) {
				var current = stack[index];
				self.resolveLayerImage(current, function(img) {
					current.img = img;
					self.stacki = index;
					self.createfilter(current.hue, current.saturation, current.brightness, current.alpha);
					self.generatestackcanvas();
					if (--pending === 0) {
						self.stacki = 0;
						self.buildLayerStrip();
						self.changestacki(0);
						self.changemode("main");
						self.draw();
						updateimgs();
						if (typeof restoreSessionAfterLoad === "function") restoreSessionAfterLoad();
						if (typeof persistDraft === "function") persistDraft();
					}
				});
			})(i);
		}
	};

	self.preloadEmblems(function() {
		try {
			loadedall();
		} catch (err) {
			console.error("loadedall failed:", err);
			if (typeof finishBoot === "function") finishBoot();
		}
	});
}
