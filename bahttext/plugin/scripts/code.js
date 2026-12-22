// Adds BAHTTEXT, THAINUMTEXT, THAIDATE and THAIDIGIT to the spreadsheet editor as a custom function library.
(function (window) {
	var LIB_NAME = "ThaiBahtText";

	// Stored as source text by the editor, so it must not use anything from outside.
	var library = function () {
		var DIGIT = ["", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"];
		var PLACE = ["", "สิบ", "ร้อย", "พัน", "หมื่น", "แสน"];

		// digits: string of 0-9, any length
		function readInt(digits) {
			digits = digits.replace(/^0+/, "");
			if (!digits) return "";
			var out = "";
			var low = digits;
			if (digits.length > 6) {
				out = readInt(digits.slice(0, -6)) + "ล้าน";
				low = digits.slice(-6);
			}
			for (var i = 0; i < low.length; i++) {
				var d = Number(low.charAt(i));
				var p = low.length - 1 - i;
				if (d === 0) continue;
				if (p === 1) out += (d === 1 ? "" : d === 2 ? "ยี่" : DIGIT[d]) + "สิบ";
				else if (p === 0 && d === 1 && digits.length > 1) out += "เอ็ด";
				else out += DIGIT[d] + PLACE[p];
			}
			return out;
		}

		// plain decimal digits, 15 significant digits like a spreadsheet cell
		function toParts(value) {
			var m = /^(\d)(?:\.(\d+))?e([+-]\d+)$/.exec(Math.abs(value).toExponential(14));
			if (!m) throw new Error("not a finite number");
			var all = m[1] + (m[2] || "");
			var point = Number(m[3]) + 1;
			while (point <= 0) { all = "0" + all; point++; }
			while (all.length < point) all += "0";
			return { int: all.slice(0, point), frac: all.slice(point).replace(/0+$/, "") };
		}

		function addOne(digits) {
			var a = digits.split(""), i = a.length - 1;
			while (i >= 0 && a[i] === "9") a[i--] = "0";
			if (i < 0) return "1" + a.join("");
			a[i] = String(Number(a[i]) + 1);
			return a.join("");
		}

		/**
		 * แปลงตัวเลขเป็นคำอ่านจำนวนเงินภาษาไทย (บาท/สตางค์)
		 * @customfunction
		 * @param {number} number จำนวนเงินที่ต้องการแปลง
		 * @returns {string} คำอ่านจำนวนเงิน
		 */
		function BAHTTEXT(number) {
			var p = toParts(number);
			var cents = p.int + (p.frac + "00").slice(0, 2);
			if (p.frac.charAt(2) >= "5") cents = addOne(cents);
			var baht = readInt(cents.slice(0, -2));
			var satang = readInt(cents.slice(-2));
			if (!baht && !satang) return "ศูนย์บาทถ้วน";
			return (number < 0 ? "ลบ" : "") + (baht ? baht + "บาท" : "") + (satang ? satang + "สตางค์" : "ถ้วน");
		}
		Api.AddCustomFunction(BAHTTEXT);

		/**
		 * แปลงตัวเลขเป็นคำอ่านภาษาไทย ไม่มีหน่วยเงิน
		 * @customfunction
		 * @param {number} number ตัวเลขที่ต้องการแปลง
		 * @returns {string} คำอ่านตัวเลข
		 */
		function THAINUMTEXT(number) {
			var p = toParts(number);
			var out = (number < 0 ? "ลบ" : "") + (readInt(p.int) || "ศูนย์");
			if (p.frac) {
				out += "จุด";
				for (var i = 0; i < p.frac.length; i++) out += DIGIT[Number(p.frac.charAt(i))] || "ศูนย์";
			}
			return out;
		}
		Api.AddCustomFunction(THAINUMTEXT);

		var MONTHS = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
		var MONTHS_SHORT = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
		var DAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
		var DAYS_SHORT = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];

		function pad(n) {
			return (n < 10 ? "0" : "") + n;
		}

		/**
		 * แปลงวันที่เป็นข้อความภาษาไทย ปี พ.ศ.
		 * @customfunction
		 * @param {number} date วันที่
		 * @param {string} [format] รูปแบบ เช่น d mmmm bbbb (b = พ.ศ., y = ค.ศ.) ถ้าไม่ใส่จะใช้ d mmmm bbbb
		 * @returns {string} วันที่ภาษาไทย
		 */
		function THAIDATE(date, format) {
			var serial = Math.floor(date);
			if (serial === 0) return "";
			if (!(serial > 0)) throw new Error("not a date");
			// spreadsheets count a 29 February 1900 that never existed
			var t = new Date(Date.UTC(1899, 11, serial < 60 ? 31 : 30) + serial * 86400000);
			var d = t.getUTCDate(), m = t.getUTCMonth(), y = t.getUTCFullYear(), w = t.getUTCDay();
			var parts = {
				d: d, dd: pad(d), ddd: DAYS_SHORT[w], dddd: DAYS[w],
				m: m + 1, mm: pad(m + 1), mmm: MONTHS_SHORT[m], mmmm: MONTHS[m],
				yy: pad(y % 100), yyyy: y, bb: pad((y + 543) % 100), bbbb: y + 543
			};
			return (format || "d mmmm bbbb").replace(/d{1,4}|m{1,4}|yyyy|yy|bbbb|bb/gi, function (token) {
				return String(parts[token.toLowerCase()]);
			});
		}
		Api.AddCustomFunction(THAIDATE);

		/**
		 * เปลี่ยนเลขอารบิกเป็นเลขไทย
		 * @customfunction
		 * @param {any} text ข้อความหรือตัวเลข
		 * @returns {string} ข้อความที่เป็นเลขไทย
		 */
		function THAIDIGIT(text) {
			if (text === null || text === undefined) return "";
			if (typeof text === "number") text = Number(text.toPrecision(15));
			return String(text).replace(/[0-9]/g, function (c) {
				return String.fromCharCode(0x0E50 + Number(c));
			});
		}
		Api.AddCustomFunction(THAIDIGIT);
	};

	// Thai results show as boxes when nothing else in the file is Thai, because the
	// editor only loads a Thai font once it meets Thai text. The rejected name makes
	// it look one up, and switching locale and back makes it load. The file is untouched.
	function loadThaiFont() {
		var locale = Api.GetLocale();
		var english = locale === 1033 || locale === 2057;
		// switching back would reset separators the user has customised
		if (english && Api.Format("1234.5", "#,##0.0") !== "1,234.5") return true;
		try {
			Api.AddDefName("ThaiBahtTextFont", '="ก"&');
		} catch (e) {}
		Api.SetLocale(locale === 1033 ? 2057 : 1033);
		Api.SetLocale(locale);
		return true;
	}

	function hasFormulas() {
		return Api.GetSheets().some(function (sheet) {
			// not GetUsedRange(): it hangs on sheets with formatting out to the last row
			var all = sheet.GetRange("A1:XFD1048576");
			return ["BAHTTEXT(", "THAINUMTEXT(", "THAIDATE(", "THAIDIGIT("].some(function (name) {
				return !!all.Find({ What: name, LookIn: "xlFormulas", LookAt: "xlPart" });
			});
		});
	}

	// Registering recalculates only the first cell of a formula that was filled down.
	// The rest stay at #NAME? until their formula is entered again.
	function repairFormulas() {
		var broken = [];
		Api.GetSheets().forEach(function (sheet) {
			var all = sheet.GetRange("A1:XFD1048576");
			["BAHTTEXT(", "THAINUMTEXT(", "THAIDATE(", "THAIDIGIT("].forEach(function (name) {
				var seen = {};
				var cell = all.Find({ What: name, LookIn: "xlFormulas", LookAt: "xlPart" });
				while (cell) {
					var address = cell.GetAddress(false, false);
					if (seen[address]) break;
					seen[address] = true;
					if (cell.GetText() === "#NAME?") broken.push(cell);
					cell = all.FindNext(cell);
				}
			});
		});
		broken.forEach(function (cell) {
			var formula = cell.GetFormula();
			if (typeof formula !== "string" || formula.charAt(0) !== "=") return;
			// a formula entered into a text cell would become plain text
			if (cell.GetNumberFormat() === "@") cell.SetNumberFormat("General");
			cell.SetValue(formula);
		});
		return true;
	}

	function isRegistered(json) {
		try {
			return JSON.parse(json).macrosArray.some(function (item) {
				return item.name === LIB_NAME && item.value === "(" + library.toString() + ")()";
			});
		} catch (e) {
			return false;
		}
	}

	window.Asc.plugin.init = function () {
		var plugin = this;

		function close() {
			plugin.executeCommand("close", "");
		}

		// The editor silently skips a command while it is busy (such as loading a font),
		// so every command returns a value and is sent again when nothing comes back.
		function run(command, done) {
			var tries = 0;
			(function send() {
				plugin.callCommand(command, false, true, function (result) {
					if (result !== undefined || ++tries > 60) done(result);
					else setTimeout(send, 500);
				});
			})();
		}

		// Registering also makes the editor recalculate the formulas already in the file.
		function register() {
			var code = "function () { Api.AddCustomFunctionLibrary(" + JSON.stringify(LIB_NAME) + ", " + library.toString() + "); return true; }";
			run(code, function () {
				run(repairFormulas, close);
			});
		}

		run(loadThaiFont, function () {
			plugin.executeMethod("GetCustomFunctions", [], function (json) {
				if (!isRegistered(json)) return register();
				// already known to the editor: only files that use it need the recalculation
				run(hasFormulas, function (found) {
					if (found) register();
					else close();
				});
			});
		});
	};

	window.Asc.plugin.button = function () {
		this.executeCommand("close", "");
	};
})(window);
