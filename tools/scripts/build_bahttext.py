"""Build bahttext/native.js from bahttext/plugin/scripts/code.js.

The plugin only runs in the editor window. Saving and PDF export use a separate converter,
so patch-bahttext.ps1 appends the same function library to sdk-all.js for it.
Run this after every change to the library in code.js.
"""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[2] / "bahttext"
source = (root / "plugin/scripts/code.js").read_text(encoding="utf-8")
start = source.index("var library = ") + len("var library = ")
end = source.index("\n\t};\n", start) + 3
functions = {"macrosArray": [{"name": "ThaiBahtText", "value": "(" + source[start:end] + ")()"}]}
value = json.dumps(json.dumps(functions))
(root / "native.js").write_text(
    '\n/* ThaiBahtText begin */\n'
    '(function(w){if(!w["NATIVE_EDITOR_ENJINE"]||w.localStorage)return;'
    'var s=w.localStorage={};s.getItem=function(k){return this[k]};s.setItem=function(k,v){this[k]=v};'
    's["cell-custom-functions-library"]=' + value + ';})(window);\n'
    '/* ThaiBahtText end */\n',
    encoding="ascii", newline="\n")
