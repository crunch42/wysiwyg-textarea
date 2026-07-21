/*!
 * RichEditor — lightweight html rich-text editor for <textarea> elements.
 *
 * Usage:
 *   <textarea class="rich-editor" name="body">...</textarea>
 *   <script src="rich-editor.js"></script>
 *
 * Auto-initializes every textarea with class "rich-editor" on DOMContentLoaded.
 * Manual init (e.g. for dynamically added textareas):
 *   RichEditor.init(document.querySelector('textarea.my-area'));
 *
 * The editor keeps the original textarea in sync (hidden), so normal form
 * POSTs work unchanged — textarea.value contains the generated HTML.
 */
(function () {
  'use strict';

  var CLASS_NAME = 'rich-editor';

  /* ------------------------------------------------------------------ CSS */

  var CSS = [
    '.rte-wrap{border:1px solid #ccc;border-radius:6px;background:#fff;',
    '  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;}',
    '.rte-wrap.rte-focused{border-color:#2276d2;box-shadow:0 0 0 2px rgba(34,118,210,.15);}',
    '.rte-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:2px;',
    '  padding:4px 6px;border-bottom:1px solid #e0e0e0;background:#f7f7f7;',
    '  border-radius:6px 6px 0 0;user-select:none;-webkit-user-select:none;}',
    '.rte-btn{display:inline-flex;align-items:center;justify-content:center;',
    '  min-width:28px;height:28px;padding:0 5px;border:1px solid transparent;',
    '  border-radius:4px;background:transparent;color:#333;font-size:13px;',
    '  line-height:1;cursor:pointer;}',
    '.rte-btn:hover{background:#e8e8e8;}',
    '.rte-btn.rte-active{background:#d5e6f7;border-color:#a7c9ec;color:#1a5da8;}',
    '.rte-btn svg{width:16px;height:16px;fill:currentColor;pointer-events:none;}',
    '.rte-btn b{font-weight:700;}',
    '.rte-btn i{font-style:italic;font-family:Georgia,serif;}',
    '.rte-btn s{text-decoration:line-through;}',
    '.rte-btn small{font-size:10px;}',
    '.rte-sep{width:1px;height:20px;margin:0 4px;background:#d7d7d7;}',
    '.rte-colorwrap{position:relative;display:inline-flex;cursor:pointer;}',
    '.rte-colorwrap input[type=color]{position:absolute;width:0;height:0;',
    '  opacity:0;border:0;padding:0;pointer-events:none;}',
    '.rte-popup{display:none;position:absolute;left:0;top:calc(100% + 4px);',
    '  z-index:1000;grid-template-columns:repeat(5,22px);gap:6px;padding:8px;',
    '  background:#fff;border:1px solid #ccc;border-radius:6px;',
    '  box-shadow:0 4px 12px rgba(0,0,0,.18);}',
    '.rte-pswatch{width:22px;height:22px;border-radius:4px;cursor:pointer;',
    '  border:1px solid rgba(0,0,0,.2);box-sizing:border-box;}',
    '.rte-pswatch:hover{transform:scale(1.12);}',
    '.rte-pswatch.rte-current{outline:2px solid #1a5da8;outline-offset:1px;}',
    '.rte-custom{grid-column:1/-1;margin-top:2px;padding:4px 0;font-size:12px;',
    '  border:1px solid #ccc;border-radius:4px;background:#f7f7f7;cursor:pointer;}',
    '.rte-custom:hover{background:#e8e8e8;}',
    '.rte-swatch{display:block;width:14px;height:3px;margin-top:1px;',
    '  background:#e03e3e;border-radius:1px;}',
    '.rte-bgsquare{display:flex;align-items:center;justify-content:center;',
    '  width:16px;height:16px;border-radius:3px;background:#e03e3e;color:#fff;',
    '  font-size:11px;font-weight:700;line-height:1;}',
    '.rte-colorbtn{display:inline-flex;flex-direction:column;align-items:center;',
    '  justify-content:center;font-size:12px;font-weight:600;}',
    '.rte-content{min-height:180px;padding:12px 14px;outline:none;overflow-y:auto;',
    '  color:#000;font-size:15px;line-height:1.5;border-radius:0 0 6px 6px;}',
    '.rte-content h1{font-size:2em;margin:.5em 0 .3em;}',
    '.rte-content h2{font-size:1.6em;margin:.5em 0 .3em;}',
    '.rte-content h3{font-size:1.35em;margin:.5em 0 .3em;}',
    '.rte-content h4{font-size:1.15em;margin:.5em 0 .3em;}',
    '.rte-content h5{font-size:1em;margin:.5em 0 .3em;}',
    '.rte-content h6{font-size:.85em;margin:.5em 0 .3em;}',
    '.rte-content p{margin:.4em 0;}',
    '.rte-content ul,.rte-content ol{margin:.4em 0;padding-left:2em;}',
    '.rte-content small{font-size:.8em;}',
    '.rte-content hr{border:0;border-top:1px solid #ccc;margin:.8em 0;}',
    '.rte-code{display:none;width:100%;min-height:180px;padding:12px 14px;',
    '  border:0;outline:none;resize:vertical;box-sizing:border-box;',
    '  font-family:Menlo,Consolas,"Courier New",monospace;font-size:13px;',
    '  line-height:1.5;color:#222;background:#fafafa;border-radius:0 0 6px 6px;}',
    '.rte-wrap.rte-codemode .rte-content{display:none;}',
    '.rte-wrap.rte-codemode .rte-code{display:block;}',
    '.rte-wrap.rte-codemode .rte-btn:not(.rte-codebtn){opacity:.35;pointer-events:none;}',
    '.rte-codebtn{font-family:Menlo,Consolas,monospace;font-size:11px;}',
    'textarea.' + CLASS_NAME + '.rte-initialized{display:none;}'
  ].join('\n');

  /* ---------------------------------------------------------------- Icons */

  function svg(paths) {
    return '<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">' + paths + '</svg>';
  }
  var ICONS = {
    ol: svg('<path d="M1.7 2.3h1v3h-.9v-2.2h-.6v-.8h.5zM1 8.9c0-.8.6-1.2 1.3-1.2.7 0 1.2.4 1.2 1 0 .5-.3.8-.7 1.1l-.5.4h1.3V11H1v-.7l1.2-1c.3-.2.4-.4.4-.6 0-.2-.2-.4-.4-.4-.3 0-.4.2-.4.5zM2.3 12.7c.7 0 1.2.4 1.2 1 0 .3-.2.6-.5.7.3.1.6.4.6.8 0 .6-.5 1-1.3 1-.7 0-1.2-.3-1.3-.9l.8-.2c0 .3.2.4.5.4s.4-.1.4-.3c0-.3-.2-.4-.5-.4h-.3v-.7h.3c.3 0 .4-.1.4-.3 0-.2-.1-.3-.4-.3-.2 0-.4.1-.4.4l-.8-.2c.1-.6.6-1 1.3-1z"/><path d="M5.5 3h9.5v1.2H5.5zM5.5 8.4h9.5v1.2H5.5zM5.5 13.8h9.5V15H5.5z"/>'),
    ul: svg('<circle cx="2.2" cy="3.6" r="1.3"/><circle cx="2.2" cy="9" r="1.3"/><circle cx="2.2" cy="14.4" r="1.3"/><path d="M5.5 3h9.5v1.2H5.5zM5.5 8.4h9.5v1.2H5.5zM5.5 13.8h9.5V15H5.5z"/>'),
    left: svg('<path d="M1 2h14v1.4H1zM1 5.5h9v1.4H1zM1 9h14v1.4H1zM1 12.5h9v1.4H1z"/>'),
    center: svg('<path d="M1 2h14v1.4H1zM3.5 5.5h9v1.4h-9zM1 9h14v1.4H1zM3.5 12.5h9v1.4h-9z"/>'),
    right: svg('<path d="M1 2h14v1.4H1zM6 5.5h9v1.4H6zM1 9h14v1.4H1zM6 12.5h9v1.4H6z"/>'),
    full: svg('<path d="M1 2h14v1.4H1zM1 5.5h14v1.4H1zM1 9h14v1.4H1zM1 12.5h14v1.4H1z"/>'),
    hr: svg('<path d="M1 7.3h14v1.4H1z"/><path d="M4 2.5h8v1.2H4zM4 12.3h8v1.2H4z" opacity=".35"/>')
  };

  /* Ten preset colors shown in the native color-picker popup (via datalist). */
  var PRESET_COLORS = [
    '#000000', '#666666', '#ffffff', '#e03e3e', '#f57c00',
    '#fbc02d', '#388e3c', '#00838f', '#1976d2', '#7b1fa2'
  ];
  var PRESET_LIST_ID = 'rte-color-presets';

  function injectPresets() {
    if (document.getElementById(PRESET_LIST_ID)) return;
    var dl = document.createElement('datalist');
    dl.id = PRESET_LIST_ID;
    PRESET_COLORS.forEach(function (c) {
      var opt = document.createElement('option');
      opt.value = c;
      dl.appendChild(opt);
    });
    document.body.appendChild(dl);
  }

  /* ------------------------------------------------------------- Buttons */

  // type: 'block' | 'cmd' | 'small' | 'color' | 'sep'
  var BUTTONS = [
    { type: 'block', value: 'h1', html: '<b>H1</b>', title: 'Heading 1' },
    { type: 'block', value: 'h2', html: '<b>H2</b>', title: 'Heading 2' },
    { type: 'block', value: 'h3', html: '<b>H3</b>', title: 'Heading 3' },
    { type: 'block', value: 'h4', html: '<b>H4</b>', title: 'Heading 4' },
    { type: 'block', value: 'h5', html: '<b>H5</b>', title: 'Heading 5' },
    { type: 'block', value: 'h6', html: '<b>H6</b>', title: 'Heading 6' },
    { type: 'block', value: 'p',  html: '&#182;',    title: 'Paragraph' },
    { type: 'sep' },
    { type: 'cmd', cmd: 'insertOrderedList',   html: ICONS.ol, title: 'Ordered list',   state: true },
    { type: 'cmd', cmd: 'insertUnorderedList', html: ICONS.ul, title: 'Unordered list', state: true },
    { type: 'cmd', cmd: 'insertHorizontalRule', html: ICONS.hr, title: 'Divider (horizontal rule)' },
    { type: 'sep' },
    { type: 'cmd', cmd: 'bold',          html: '<b>B</b>', title: 'Bold (Ctrl+B)',   state: true },
    { type: 'cmd', cmd: 'italic',        html: '<i>I</i>', title: 'Italic (Ctrl+I)', state: true },
    { type: 'cmd', cmd: 'strikeThrough', html: '<s>S</s>', title: 'Strikethrough',   state: true },
    { type: 'small', html: '<small>A</small>', title: 'Small text' },
    { type: 'sep' },
    { type: 'color', cmd: 'foreColor', letter: 'A', title: 'Text color',       defaultColor: '#e03e3e' },
    { type: 'color', cmd: 'backColor', letter: 'A', title: 'Background color', defaultColor: '#e03e3e', highlight: true },
    { type: 'sep' },
    { type: 'cmd', cmd: 'justifyLeft',   html: ICONS.left,   title: 'Align left',    state: true },
    { type: 'cmd', cmd: 'justifyCenter', html: ICONS.center, title: 'Align center',  state: true },
    { type: 'cmd', cmd: 'justifyRight',  html: ICONS.right,  title: 'Align right',   state: true },
    { type: 'cmd', cmd: 'justifyFull',   html: ICONS.full,   title: 'Justify',       state: true },
    { type: 'sep' },
    { type: 'code', html: '&lt;/&gt;', title: 'View/edit HTML source' }
  ];

  /* -------------------------------------------------------------- Helpers */

  function exec(cmd, value) {
    // Omit the value argument entirely when unused: some browsers stringify
    // null and use it (e.g. insertHorizontalRule makes <hr id="null">).
    if (value === undefined || value === null) {
      document.execCommand(cmd, false);
    } else {
      document.execCommand(cmd, false, value);
    }
  }

  function closestTag(node, tagName, boundary) {
    while (node && node !== boundary) {
      if (node.nodeType === 1 && node.tagName === tagName) return node;
      node = node.parentNode;
    }
    return null;
  }

  /* Remove <script> elements, inline event handlers (on*), and javascript:
   * URLs from an HTML string (parsed detached, never executed). */
  function stripScripts(html) {
    var tmp = document.createElement('div');
    tmp.innerHTML = html;
    var scripts = tmp.querySelectorAll('script');
    for (var i = 0; i < scripts.length; i++) {
      scripts[i].parentNode.removeChild(scripts[i]);
    }
    var els = tmp.querySelectorAll('*');
    for (var j = 0; j < els.length; j++) {
      var el = els[j], attrs = el.attributes, k;
      for (k = attrs.length - 1; k >= 0; k--) {
        var name = attrs[k].name.toLowerCase();
        if (name.indexOf('on') === 0) {
          el.removeAttribute(attrs[k].name);
        } else if ((name === 'href' || name === 'src' || name === 'xlink:href') &&
                   /^\s*javascript:/i.test(attrs[k].value)) {
          el.removeAttribute(attrs[k].name);
        }
      }
    }
    return tmp.innerHTML;
  }

  /* Parse "#rrggbb", "#rgb", "rgb(...)" or "rgba(...)" into [r,g,b] (null if
   * unparseable or fully transparent). */
  function colorToRgb(str) {
    if (!str) return null;
    str = String(str).trim().toLowerCase();
    if (str.charAt(0) === '#') {
      var h = str.substring(1);
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      if (h.length !== 6) return null;
      return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
    }
    var m = str.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?/);
    if (m) {
      if (m[4] !== undefined && parseFloat(m[4]) === 0) return null;
      return [+m[1], +m[2], +m[3]];
    }
    return null;
  }

  function rgbEqual(a, b) {
    return !!a && !!b && a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  }

  function selectionInside(el) {
    var sel = window.getSelection();
    if (!sel.rangeCount) return false;
    var node = sel.getRangeAt(0).commonAncestorContainer;
    return el.contains(node.nodeType === 1 ? node : node.parentNode);
  }

  /* ------------------------------------------------------------- Instance */

  var instances = [];

  function RichEditorInstance(textarea) {
    var self = this;
    this.textarea = textarea;

    // Structure
    this.wrap = document.createElement('div');
    this.wrap.className = 'rte-wrap';
    this.toolbar = document.createElement('div');
    this.toolbar.className = 'rte-toolbar';
    this.content = document.createElement('div');
    this.content.className = 'rte-content';
    this.content.contentEditable = 'true';
    this.content.innerHTML = stripScripts(textarea.value) || '<p><br></p>';
    this.codeArea = document.createElement('textarea');
    this.codeArea.className = 'rte-code';
    this.codeMode = false;
    if (textarea.style.minHeight) {
      this.content.style.minHeight = textarea.style.minHeight;
      this.codeArea.style.minHeight = textarea.style.minHeight;
    }

    this.stateButtons = []; // [{btn, check(fn)->bool}]
    this.buildToolbar();

    this.wrap.appendChild(this.toolbar);
    this.wrap.appendChild(this.content);
    this.wrap.appendChild(this.codeArea);
    textarea.parentNode.insertBefore(this.wrap, textarea);
    textarea.classList.add('rte-initialized');

    // Sync editor -> textarea
    this.content.addEventListener('input', function () { self.sync(); });
    this.codeArea.addEventListener('input', function () { self.sync(); });
    if (textarea.form) {
      textarea.form.addEventListener('submit', function () { self.sync(); });
    }

    // Focus styling
    this.content.addEventListener('focus', function () { self.wrap.classList.add('rte-focused'); });
    this.content.addEventListener('blur',  function () { self.wrap.classList.remove('rte-focused'); });

    // Use <b>/<i> style tags consistently; colors as inline CSS spans
    this.content.addEventListener('focus', function () {
      try { document.execCommand('styleWithCSS', false, false); } catch (e) {}
    });
  }

  RichEditorInstance.prototype.sync = function () {
    this.textarea.value = this.codeMode
      ? stripScripts(this.codeArea.value)
      : this.content.innerHTML;
  };

  /* Switch between WYSIWYG and HTML source view. */
  RichEditorInstance.prototype.toggleCode = function () {
    this.codeMode = !this.codeMode;
    this.wrap.classList.toggle('rte-codemode', this.codeMode);
    if (this.codeBtn) this.codeBtn.classList.toggle('rte-active', this.codeMode);
    if (this.codeMode) {
      this.codeArea.value = this.content.innerHTML;
      this.codeArea.focus();
    } else {
      this.content.innerHTML = stripScripts(this.codeArea.value);
      this.content.focus();
    }
    this.sync();
  };

  RichEditorInstance.prototype.focusExec = function (fn) {
    this.content.focus();
    fn();
    this.sync();
    this.updateToolbar();
  };

  RichEditorInstance.prototype.buildToolbar = function () {
    var self = this;

    BUTTONS.forEach(function (def) {
      if (def.type === 'sep') {
        var sep = document.createElement('span');
        sep.className = 'rte-sep';
        self.toolbar.appendChild(sep);
        return;
      }

      if (def.type === 'color') {
        self.toolbar.appendChild(self.makeColorButton(def));
        return;
      }

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rte-btn';
      btn.title = def.title;
      btn.innerHTML = def.html;

      if (def.type === 'code') {
        btn.classList.add('rte-codebtn');
        self.codeBtn = btn;
        btn.addEventListener('click', function () { self.toggleCode(); });
        self.toolbar.appendChild(btn);
        return;
      }

      // Keep the editor selection: act on mousedown and swallow focus loss.
      btn.addEventListener('mousedown', function (e) {
        e.preventDefault();
        if (def.type === 'block') {
          self.focusExec(function () { exec('formatBlock', '<' + def.value + '>'); });
        } else if (def.type === 'cmd') {
          self.focusExec(function () { exec(def.cmd); });
        } else if (def.type === 'small') {
          self.focusExec(function () { self.toggleSmall(); });
        }
      });

      // Register active-state checks
      if (def.type === 'block') {
        self.stateButtons.push({ btn: btn, check: function () {
          var v = '';
          try { v = document.queryCommandValue('formatBlock'); } catch (e) {}
          return String(v).toLowerCase() === def.value;
        }});
      } else if (def.type === 'cmd' && def.state) {
        self.stateButtons.push({ btn: btn, check: function () {
          try { return document.queryCommandState(def.cmd); } catch (e) { return false; }
        }});
      } else if (def.type === 'small') {
        self.stateButtons.push({ btn: btn, check: function () {
          var sel = window.getSelection();
          if (!sel.rangeCount) return false;
          return !!closestTag(sel.anchorNode, 'SMALL', self.content);
        }});
      }

      self.toolbar.appendChild(btn);
    });
  };

  RichEditorInstance.prototype.makeColorButton = function (def) {
    var self = this;
    var wrap = document.createElement('span');
    wrap.className = 'rte-colorwrap rte-btn rte-colorbtn';
    wrap.title = def.title;

    // Text color: "A" over a colored underline swatch.
    // Background color: colored square with a white "A" in the middle.
    var letter = document.createElement('span');
    letter.textContent = def.letter;
    var swatch = null;
    if (def.highlight) {
      letter.className = 'rte-bgsquare';
      letter.style.background = def.defaultColor;
    } else {
      swatch = document.createElement('span');
      swatch.className = 'rte-swatch';
      swatch.style.background = def.defaultColor;
    }

    var input = document.createElement('input');
    input.type = 'color';
    input.value = def.defaultColor;
    input.tabIndex = -1;
    input.setAttribute('list', PRESET_LIST_ID);

    var savedRange = null;
    function saveRange() {
      var sel = window.getSelection();
      if (sel.rangeCount && selectionInside(self.content)) {
        savedRange = sel.getRangeAt(0).cloneRange();
      }
    }

    function apply(color) {
      if (savedRange) {
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(savedRange);
      }
      self.content.focus();
      try { document.execCommand('styleWithCSS', false, true); } catch (e) {}
      if (def.cmd === 'backColor') {
        // hiliteColor colors only the selection (not the whole block) where supported
        if (!document.execCommand('hiliteColor', false, color)) {
          exec('backColor', color);
        }
      } else {
        exec(def.cmd, color);
      }
      try { document.execCommand('styleWithCSS', false, false); } catch (e) {}
      if (swatch) swatch.style.background = color;
      else letter.style.background = color;
      self.sync();
    }

    // Preset popup: 10 swatches (current one highlighted) + custom picker.
    var popup = document.createElement('div');
    popup.className = 'rte-popup';
    PRESET_COLORS.forEach(function (c) {
      var sw = document.createElement('span');
      sw.className = 'rte-pswatch';
      sw.style.background = c;
      sw.title = c;
      sw.setAttribute('data-color', c);
      sw.addEventListener('mousedown', function (e) {
        e.preventDefault();
        e.stopPropagation();
        apply(c);
        closePopup();
      });
      popup.appendChild(sw);
    });
    var custom = document.createElement('button');
    custom.type = 'button';
    custom.className = 'rte-custom';
    custom.textContent = 'Custom…';
    custom.addEventListener('mousedown', function (e) {
      e.preventDefault();
      e.stopPropagation();
      closePopup();
      input.click(); // selection already saved when the popup opened
    });
    popup.appendChild(custom);

    function outside(e) {
      if (!wrap.contains(e.target)) closePopup();
    }
    function closePopup() {
      popup.style.display = 'none';
      document.removeEventListener('mousedown', outside, true);
    }
    function openPopup() {
      // Highlight the preset matching the color at the current selection
      var cur = null;
      try { cur = colorToRgb(document.queryCommandValue(def.cmd)); } catch (e) {}
      var sws = popup.querySelectorAll('.rte-pswatch');
      var anyMatch = false;
      for (var i = 0; i < sws.length; i++) {
        var match = rgbEqual(colorToRgb(sws[i].getAttribute('data-color')), cur);
        sws[i].classList.toggle('rte-current', match);
        if (match) anyMatch = true;
      }
      // No color set / no preset match: text color effectively defaults to black
      if (!anyMatch && def.cmd === 'foreColor') {
        for (i = 0; i < sws.length; i++) {
          if (rgbEqual(colorToRgb(sws[i].getAttribute('data-color')), [0, 0, 0])) {
            sws[i].classList.add('rte-current');
            break;
          }
        }
      }
      popup.style.display = 'grid';
      document.addEventListener('mousedown', outside, true);
    }

    wrap.addEventListener('mousedown', function (e) {
      if (e.target === input || popup.contains(e.target)) return;
      e.preventDefault(); // keep the editor selection
      saveRange();
      if (popup.style.display === 'grid') closePopup(); else openPopup();
    });

    input.addEventListener('input', function () {
      apply(input.value);
    });

    wrap.appendChild(letter);
    if (swatch) wrap.appendChild(swatch);
    wrap.appendChild(input);
    wrap.appendChild(popup);
    return wrap;
  };

  /* Toggle <small> around the current selection. */
  RichEditorInstance.prototype.toggleSmall = function () {
    var sel = window.getSelection();
    if (!sel.rangeCount || !selectionInside(this.content)) return;
    var range = sel.getRangeAt(0);
    var existing = closestTag(sel.anchorNode, 'SMALL', this.content);

    if (existing) {
      // Unwrap
      var parent = existing.parentNode;
      while (existing.firstChild) parent.insertBefore(existing.firstChild, existing);
      parent.removeChild(existing);
      parent.normalize();
      return;
    }

    if (range.collapsed) return; // nothing selected, nothing to wrap

    var small = document.createElement('small');
    try {
      range.surroundContents(small);
    } catch (e) {
      // Selection crosses element boundaries — extract and rewrap.
      small.appendChild(range.extractContents());
      range.insertNode(small);
    }
    // Re-select the wrapped content
    sel.removeAllRanges();
    var r = document.createRange();
    r.selectNodeContents(small);
    sel.addRange(r);
  };

  RichEditorInstance.prototype.updateToolbar = function () {
    if (this.codeMode || !selectionInside(this.content)) return;
    this.stateButtons.forEach(function (s) {
      s.btn.classList.toggle('rte-active', s.check());
    });
  };

  /* ----------------------------------------------------------------- API */

  function injectCSS() {
    if (document.getElementById('rte-styles')) return;
    var style = document.createElement('style');
    style.id = 'rte-styles';
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function init(target) {
    injectCSS();
    injectPresets();
    var areas;
    if (!target) {
      areas = document.querySelectorAll('textarea.' + CLASS_NAME);
    } else if (typeof target === 'string') {
      areas = document.querySelectorAll(target);
    } else {
      areas = [target];
    }
    var created = [];
    Array.prototype.forEach.call(areas, function (ta) {
      if (ta.classList.contains('rte-initialized')) return;
      var inst = new RichEditorInstance(ta);
      instances.push(inst);
      created.push(inst);
    });
    return created;
  }

  document.addEventListener('selectionchange', function () {
    instances.forEach(function (inst) { inst.updateToolbar(); });
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); });
  } else {
    init();
  }

  window.RichEditor = { init: init, instances: instances };
})();