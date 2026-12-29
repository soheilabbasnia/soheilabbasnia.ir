(function () {
    "use strict";

    function enhanceSelect(selectEl) {
        if (!selectEl || selectEl.dataset.enhanced === "1") return null;
        selectEl.dataset.enhanced = "1";

        var wrap = document.createElement("div");
        wrap.className = "custom-select";
        selectEl.parentNode.insertBefore(wrap, selectEl);
        wrap.appendChild(selectEl);
        selectEl.classList.add("custom-select-native");

        var trigger = document.createElement("button");
        trigger.type = "button";
        trigger.className = "custom-select-trigger";
        trigger.setAttribute("aria-haspopup", "listbox");
        trigger.setAttribute("aria-expanded", "false");

        var labelSpan = document.createElement("span");
        var arrowSpan = document.createElement("span");
        arrowSpan.className = "custom-select-arrow";
        trigger.appendChild(labelSpan);
        trigger.appendChild(arrowSpan);
        wrap.appendChild(trigger);

        var menu = document.createElement("ul");
        menu.className = "custom-select-menu";
        menu.setAttribute("role", "listbox");
        wrap.appendChild(menu);

        function sync() {
            var currentOpt = selectEl.options[selectEl.selectedIndex];
            labelSpan.textContent = currentOpt ? currentOpt.textContent : "";
            var optEls = menu.querySelectorAll(".custom-select-option");
            Array.prototype.forEach.call(optEls, function (li) {
                var active = li.getAttribute("data-value") === selectEl.value;
                li.classList.toggle("is-selected", active);
                li.setAttribute("aria-selected", active ? "true" : "false");
            });
        }

        function closeMenu() {
            wrap.classList.remove("is-open");
            trigger.setAttribute("aria-expanded", "false");
        }

        Array.prototype.forEach.call(selectEl.options, function (opt) {
            var li = document.createElement("li");
            li.className = "custom-select-option";
            li.setAttribute("role", "option");
            li.setAttribute("data-value", opt.value);
            li.textContent = opt.textContent;
            li.addEventListener("click", function () {
                selectEl.value = opt.value;
                sync();
                closeMenu();
            });
            menu.appendChild(li);
        });

        trigger.addEventListener("click", function (e) {
            e.stopPropagation();
            var isOpen = wrap.classList.toggle("is-open");
            trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
        });

        document.addEventListener("click", function (e) {
            if (!wrap.contains(e.target)) closeMenu();
        });

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") closeMenu();
        });

        selectEl.addEventListener("change", sync);
        sync();

        return { sync: sync, close: closeMenu };
    }

    function initPricingAndModal() {
        var modal = document.getElementById("consultModal");
        if (!modal) return;

        // Ensure hidden attribute does not block CSS fade transitions
        modal.removeAttribute("hidden");

        var form = document.getElementById("consultForm");
        var planInput = document.getElementById("consultPlan");
        var customPlanCtrl = planInput && planInput.tagName === "SELECT" ? enhanceSelect(planInput) : null;
        var serviceSelect = document.getElementById("consultService");
        var customSelectCtrl = enhanceSelect(serviceSelect);
        var statusBox = document.getElementById("consultStatus");
        var submitBtn = document.getElementById("consultSubmit");
        var closeBtn = modal.querySelector(".consult-close");
        var lang = document.documentElement.getAttribute("lang") || "fa";
        var isFa = lang.toLowerCase().indexOf("fa") === 0;

        // Add subtle prev/next buttons under the 2.3x pricing carousel
        var pricingGrid = document.querySelector(".pricing-grid");
        if (pricingGrid && !document.querySelector(".pricing-nav")) {
            var navWrap = document.createElement("div");
            navWrap.className = "pricing-nav";
            navWrap.setAttribute("dir", "ltr");

            var leftSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';
            var rightSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';

            var leftBtn = document.createElement("button");
            leftBtn.type = "button";
            leftBtn.className = "pricing-nav-btn";
            leftBtn.setAttribute("aria-label", isFa ? "بعدی" : "Previous");
            leftBtn.innerHTML = leftSvg;

            var rightBtn = document.createElement("button");
            rightBtn.type = "button";
            rightBtn.className = "pricing-nav-btn";
            rightBtn.setAttribute("aria-label", isFa ? "قبلی" : "Next");
            rightBtn.innerHTML = rightSvg;

            function slideBy(px) {
                pricingGrid.scrollBy({ left: px, behavior: "smooth" });
            }

            function getStep() {
                var card = pricingGrid.querySelector(".plan-card");
                return card ? card.offsetWidth + 20 : 320;
            }

            leftBtn.addEventListener("click", function () { slideBy(-getStep()); });
            rightBtn.addEventListener("click", function () { slideBy(getStep()); });

            navWrap.appendChild(leftBtn);
            navWrap.appendChild(rightBtn);

            // Enable desktop mouse drag ("hand" grab/grabbing) to scroll the carousel
            var isDown = false;
            var startX = 0;
            var startScrollLeft = 0;
            var moved = false;

            pricingGrid.addEventListener("mousedown", function (e) {
                if (e.button !== 0) return;
                if (e.target.closest("button, a, input, select, textarea")) return;
                isDown = true;
                moved = false;
                startX = e.pageX;
                startScrollLeft = pricingGrid.scrollLeft;
                pricingGrid.classList.add("is-dragging");
            });

            window.addEventListener("mousemove", function (e) {
                if (!isDown) return;
                var dx = e.pageX - startX;
                if (Math.abs(dx) > 4) moved = true;
                pricingGrid.scrollLeft = startScrollLeft - dx;
            });

            window.addEventListener("mouseup", function () {
                if (!isDown) return;
                isDown = false;
                pricingGrid.classList.remove("is-dragging");
                if (moved) {
                    setTimeout(function () { moved = false; }, 0);
                }
            });

            var pricingSec = document.getElementById("pricing");
            var titleEl = pricingSec ? pricingSec.querySelector(".section-title") : null;
            if (titleEl && titleEl.parentNode) {
                var bar = document.createElement("div");
                bar.className = "pricing-title-bar";
                titleEl.parentNode.insertBefore(bar, titleEl);
                bar.appendChild(titleEl);
                bar.appendChild(navWrap);
            } else {
                pricingGrid.parentNode.insertBefore(navWrap, pricingGrid.nextSibling);
            }
        }

        // Toggle inside basic plan card (Store / Corporate)
        var toggleBtns = Array.prototype.slice.call(
            document.querySelectorAll(".plan-toggle-btn")
        );
        var basicPriceEl = document.getElementById("basicPlanPrice");
        var basicLabelEl = document.getElementById("basicPlanLabel");
        var basicCtaEl = document.getElementById("basicPlanCta");

        toggleBtns.forEach(function (btn) {
            btn.addEventListener("click", function () {
                toggleBtns.forEach(function (b) {
                    b.classList.remove("is-active");
                    b.setAttribute("aria-pressed", "false");
                });
                btn.classList.add("is-active");
                btn.setAttribute("aria-pressed", "true");

                var price = btn.getAttribute("data-price") || "";
                var label = btn.getAttribute("data-label") || "";
                var planName = btn.getAttribute("data-plan") || "";
                if (basicPriceEl) basicPriceEl.textContent = price;
                if (basicLabelEl) basicLabelEl.textContent = label;
                if (basicCtaEl) basicCtaEl.setAttribute("data-plan", planName);
            });
        });

        function showStatus(msg, ok) {
            if (!statusBox) return;
            statusBox.hidden = false;
            statusBox.textContent = msg;
            statusBox.className = "consult-status " + (ok ? "consult-status--ok" : "consult-status--err");
        }

        function clearStatus() {
            if (!statusBox) return;
            statusBox.hidden = true;
            statusBox.textContent = "";
        }

        function openModal(planName, serviceVal) {
            clearStatus();
            if (planInput) {
                planInput.value = planName || "";
                if (customPlanCtrl) customPlanCtrl.sync();
            }
            if (serviceSelect && serviceVal) {
                serviceSelect.value = serviceVal;
                if (customSelectCtrl) customSelectCtrl.sync();
            }
            modal.classList.add("is-open");
            modal.setAttribute("aria-hidden", "false");
            document.body.style.overflow = "hidden";
            setTimeout(function () {
                var firstInput = modal.querySelector('input[name="name"]');
                if (firstInput) firstInput.focus();
            }, 120);
        }

        function closeModal() {
            if (customSelectCtrl) customSelectCtrl.close();
            if (customPlanCtrl) customPlanCtrl.close();
            modal.classList.remove("is-open");
            modal.setAttribute("aria-hidden", "true");
            document.body.style.overflow = "";
        }

        modal.setAttribute("aria-hidden", "true");

        var openers = Array.prototype.slice.call(
            document.querySelectorAll("[data-open-consult]")
        );
        openers.forEach(function (el) {
            el.addEventListener("click", function () {
                openModal(
                    el.getAttribute("data-plan") || "",
                    el.getAttribute("data-service") || ""
                );
            });
        });

        if (closeBtn) closeBtn.addEventListener("click", closeModal);
        modal.addEventListener("click", function (e) {
            if (e.target === modal) closeModal();
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
        });

        if (!form) return;

        form.addEventListener("submit", function (e) {
            e.preventDefault();
            clearStatus();

            var data = {
                name: (form.elements.name.value || "").trim(),
                contact: (form.elements.contact.value || "").trim(),
                service: (form.elements.service.value || "").trim(),
                plan: (form.elements.plan.value || "").trim(),
                site_url: (form.elements.site_url.value || "").trim(),
                social: (form.elements.social.value || "").trim(),
                message: (form.elements.message.value || "").trim(),
                website_hp: (form.elements.website_hp.value || "").trim(),
                lang: lang,
            };

            if (!data.name || !data.contact || !data.service) {
                showStatus(
                    isFa
                        ? "لطفاً فیلدهای ستاره‌دار را تکمیل کنید."
                        : "Please fill in all required fields.",
                    false
                );
                return;
            }

            var consentBox = form.querySelector('input[type="checkbox"]');
            if (consentBox && !consentBox.checked) {
                showStatus(
                    isFa
                        ? "لطفاً تیک موافقت با تماس را بزنید."
                        : "Please agree to be contacted before submitting.",
                    false
                );
                consentBox.focus();
                return;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = isFa ? "در حال ارسال..." : "Sending...";
            }

            fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            })
                .then(function (resp) {
                    return resp.json().then(function (json) {
                        return { ok: resp.ok && json.ok, json: json };
                    });
                })
                .then(function (res) {
                    if (res.ok) {
                        showStatus(
                            isFa
                                ? "درخواست شما با موفقیت ثبت شد! به‌زودی با شما تماس می‌گیرم."
                                : "Your request has been sent! I will contact you shortly.",
                            true
                        );
                        form.reset();
                        if (customSelectCtrl) customSelectCtrl.sync();
                        if (customPlanCtrl) customPlanCtrl.sync();
                    } else {
                        showStatus(
                            isFa
                                ? "خطا در ارسال پیام. لطفاً دوباره تلاش کنید یا از تلگرام پیام دهید."
                                : "Could not send your message. Please try again or reach out via Telegram.",
                            false
                        );
                    }
                })
                .catch(function () {
                    showStatus(
                        isFa
                            ? "ارتباط با سرور برقرار نشد. لطفاً لحظاتی دیگر تلاش کنید."
                            : "Network error. Please try again in a moment.",
                        false
                    );
                })
                .finally(function () {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = isFa
                            ? "ثبت درخواست مشاوره رایگان"
                            : "Request Free Consultation";
                    }
                });
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initPricingAndModal);
    } else {
        initPricingAndModal();
    }
})();
