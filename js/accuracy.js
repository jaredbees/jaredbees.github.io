// Projection accuracy bars. Source: Projection Code\projection_accuracy_report.html,
// 2026 test, wOBA RMSE in points (hitters 100+ PA, pitchers 100+ BF).
(function () {
  var MAX = 110; // shared scale so all four panels compare directly
  var methods = ["Projection", "Last season", "3-yr avg", "Marcel"];
  var panels = [
    { title: "Hitters: all D1",             n: "2,570", v: [51, 87, 78, 56] },
    { title: "Hitters: lower level → D1",   n: "384",   v: [54, 100, 89, 69] },
    { title: "Pitchers: all D1",            n: "2,149", v: [49, 84, 75, 51] },
    { title: "Pitchers: lower level → D1",  n: "233",   v: [53, 90, 86, 64] }
  ];

  var grid = document.getElementById("acc-grid");
  if (!grid) return;

  panels.forEach(function (p) {
    var html = '<figure class="acc-panel"><figcaption><strong>' + p.title +
               '</strong><span>' + p.n + ' players</span></figcaption>';
    p.v.forEach(function (val, i) {
      var tip = methods[i] + ": " + val + " points";
      if (i > 0) {
        var pct = Math.round((1 - p.v[0] / val) * 100);
        tip += " (projection misses " + pct + "% less)";
      }
      html += '<div class="acc-row' + (i === 0 ? ' is-ours' : '') + '" title="' + tip + '">' +
                '<span class="acc-label">' + methods[i] + '</span>' +
                '<span class="acc-track"><span class="acc-bar" style="width:' + (val / MAX * 100).toFixed(1) + '%"></span></span>' +
                '<span class="acc-val">' + val + '</span>' +
              '</div>';
    });
    html += '</figure>';
    grid.insertAdjacentHTML("beforeend", html);
  });
})();
