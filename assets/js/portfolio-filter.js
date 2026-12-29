(function () {
    "use strict";

    var INITIAL_LIMIT = 8;

    function initPortfolioFilters() {
        var container = document.getElementById("portfolio");
        if (!container) return;

        var buttons = Array.prototype.slice.call(
            container.querySelectorAll(".portfolio-filter-btn")
        );
        var items = Array.prototype.slice.call(
            container.querySelectorAll(".portfolio-item")
        );

        if (!buttons.length || !items.length) return;

        var lang = document.documentElement.getAttribute("lang") || "fa";
        var isFa = lang.toLowerCase().indexOf("fa") === 0;
        var currentCat = "all";
        var expanded = false;

        // Create clean Show More / Show Less button if there are more than INITIAL_LIMIT items
        var moreWrap = null;
        var moreBtn = null;
        var expBox = container.querySelector(".experience");
        if (expBox && items.length > INITIAL_LIMIT) {
            moreWrap = document.createElement("div");
            moreWrap.className = "portfolio-more-wrap";
            moreBtn = document.createElement("button");
            moreBtn.type = "button";
            moreBtn.className = "portfolio-more-btn";
            moreWrap.appendChild(moreBtn);
            expBox.appendChild(moreWrap);
        }

        function matchesCategory(item, category) {
            if (category === "all") return true;
            var raw = item.getAttribute("data-categories") || "";
            var cats = raw.split(/\s+/).filter(Boolean);
            return cats.indexOf(category) !== -1;
        }

        function render() {
            var matched = items.filter(function (it) {
                return matchesCategory(it, currentCat);
            });
            var showLimit = currentCat === "all" && !expanded ? INITIAL_LIMIT : matched.length;
            var shown = 0;

            items.forEach(function (item) {
                if (!matchesCategory(item, currentCat)) {
                    item.hidden = true;
                    return;
                }
                shown += 1;
                item.hidden = shown > showLimit;
            });

            if (moreWrap && moreBtn) {
                if (currentCat === "all" && matched.length > INITIAL_LIMIT) {
                    moreWrap.hidden = false;
                    moreBtn.textContent = expanded
                        ? (isFa ? "نمایش کمتر" : "Show less")
                        : (isFa ? "نمایش همه پروژه‌ها (" + matched.length + ")" : "Show all projects (" + matched.length + ")");
                } else {
                    moreWrap.hidden = true;
                }
            }
        }

        if (moreBtn) {
            moreBtn.addEventListener("click", function () {
                expanded = !expanded;
                render();
            });
        }

        buttons.forEach(function (btn) {
            var cat = btn.getAttribute("data-filter") || "all";
            var countEl = btn.querySelector(".portfolio-filter-count");
            if (countEl) {
                var count = items.filter(function (it) {
                    return matchesCategory(it, cat);
                }).length;
                countEl.textContent = "(" + count + ")";
            }

            btn.addEventListener("click", function () {
                currentCat = cat;
                buttons.forEach(function (b) {
                    b.classList.remove("is-active");
                    b.setAttribute("aria-pressed", "false");
                });
                btn.classList.add("is-active");
                btn.setAttribute("aria-pressed", "true");
                render();
            });
        });

        render();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initPortfolioFilters);
    } else {
        initPortfolioFilters();
    }
})();
