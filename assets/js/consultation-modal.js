(function () {
    "use strict";

    function initPricingAndModal() {
        var modal = document.getElementById("consultModal");
        if (!modal) return;

        var form = document.getElementById("consultForm");
        var planInput = document.getElementById("consultPlan");
        var serviceSelect = document.getElementById("consultService");
        var statusBox = document.getElementById("consultStatus");
        var submitBtn = document.getElementById("consultSubmit");
        var closeBtn = modal.querySelector(".consult-close");
        var lang = document.documentElement.getAttribute("lang") || "fa";
        var isFa = lang.toLowerCase().indexOf("fa") === 0;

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
            if (planInput) planInput.value = planName || "";
            if (serviceSelect && serviceVal) serviceSelect.value = serviceVal;
            modal.hidden = false;
            document.body.style.overflow = "hidden";
            var firstInput = modal.querySelector('input[name="name"]');
            if (firstInput) firstInput.focus();
        }

        function closeModal() {
            modal.hidden = true;
            document.body.style.overflow = "";
        }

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
            if (e.key === "Escape" && !modal.hidden) closeModal();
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
