// Site theme Color mode
function getStoredTheme() {
    try {
        return window.localStorage ? window.localStorage.getItem('theme') : null;
    } catch (e) {
        return null;
    }
}

function setStoredTheme(theme) {
    try {
        if (window.localStorage) {
            window.localStorage.setItem('theme', theme);
        }
    } catch (e) {
        // Storage restricted or unavailable
    }
}

if (getStoredTheme() === 'light') {
    document.documentElement.classList.add('light');
} else {
    document.documentElement.classList.remove('light');
}

var getUrlParameter = function getUrlParameter(sParam) {
    try {
        var params = new URLSearchParams(window.location.search);
        return params.get(sParam);
    } catch (e) {
        var sPageURL = window.location.search.substring(1),
            sURLVariables = sPageURL.split('&'),
            sParameterName,
            i;

        for (i = 0; i < sURLVariables.length; i++) {
            sParameterName = sURLVariables[i].split('=');

            if (sParameterName[0] === sParam) {
                return sParameterName[1] === undefined ? true : decodeURIComponent(sParameterName[1]);
            }
        }
        return false;
    }
};
var version = getUrlParameter('version');

function setlightTheme() {
    document.documentElement.classList.add("light");
    setStoredTheme('light');
    $('#dark_theme').removeClass('active');
    $('#light_theme').addClass('active');
}
function setdarkTheme() {
    document.documentElement.classList.remove("light");
    setStoredTheme('dark');
    $('#light_theme').removeClass('active');
    $('#dark_theme').addClass('active');
}
function onThemeSwitcherItemClick(e) {
    var theme = this.dataset.theme;
    if (theme === "light") {
        setlightTheme();        
    } else {
        setdarkTheme();
    }
}

const themeSwitcherItems = document.querySelectorAll(".switcher-input");
themeSwitcherItems.forEach((item) => {
    item.addEventListener("click", onThemeSwitcherItemClick);
});

if (getStoredTheme() === 'light') {
    $('#light_theme').addClass('active');
} else {
    $('#dark_theme').addClass('active');
}

if (version === 'light') {
    setlightTheme();
} else if (version === 'dark') {
    setdarkTheme();
}