// 학생 앱은 격리된 창에서 실행됩니다. 저장 기능(localStorage)이 오류가 나지 않도록
// 창 안에서만 쓰는 임시 저장소를 앱 맨 앞에 넣습니다. (게시할 때와 교사 미리보기에서 함께 사용)
(function (root) {
  function shim() {
    ['localStorage', 'sessionStorage'].forEach(function (n) {
      try { window[n].length; return; } catch (e) {}
      var d = Object.create(null);
      var api = {
        getItem: function (k) { return k in d ? d[k] : null; },
        setItem: function (k, v) { d[k] = String(v); },
        removeItem: function (k) { delete d[k]; },
        clear: function () { for (var k in d) delete d[k]; },
        key: function (i) { return Object.keys(d)[i] || null; }
      };
      var p = new Proxy(api, {
        get: function (t, k) { if (k === 'length') return Object.keys(d).length; return k in t ? t[k] : d[k]; },
        set: function (t, k, v) { d[k] = String(v); return true; },
        deleteProperty: function (t, k) { delete d[k]; return true; },
        has: function (t, k) { return k in t || k in d; },
        ownKeys: function () { return Object.keys(d); },
        getOwnPropertyDescriptor: function (t, k) { if (k in d) return { value: d[k], writable: true, enumerable: true, configurable: true }; }
      });
      try { Object.defineProperty(window, n, { value: p, configurable: true }); } catch (e) {}
    });
  }
  var TAG = '<script>(' + shim.toString() + ')();<' + '/script>';
  function inject(html) {
    var m = html.match(/<head(\s[^>]*)?>/i) || html.match(/<!doctype[^>]*>/i);
    if (!m) return TAG + html;
    var i = m.index + m[0].length;
    return html.slice(0, i) + TAG + html.slice(i);
  }
  if (typeof module !== 'undefined') module.exports = inject;
  else root.injectShim = inject;
})(this);
