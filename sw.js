// Offline support: always try the network first, fall back to the saved copy when offline
const CACHE = "sms-v1"; // only caches that start with "sms-" belong to this app
const FILES = [
    "login.html", "index.html", "attendance.html", "grades.html", "parent.html", "student.html", "classes.html",
    "css/style.css",
    "js/common.js", "js/users.js", "js/auth.js", "js/config.js", "js/data.js", "js/main.js", "js/register-sw.js",
    "js/attendance.js", "js/summary.js", "js/grades.js", "js/parent.js", "js/student.js", "js/classes.js",
    "data/class-list.json"
];

self.addEventListener("install", function (event) {
    event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (event) {
    event.waitUntil(
        caches.keys()
            .then(function (keys) { return Promise.all(keys.filter(function (k) { return k.indexOf("sms-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); })
            .then(function () { return self.clients.claim(); })
    );
});

self.addEventListener("fetch", function (event) {
    if (event.request.method !== "GET") return;
    event.respondWith(
        fetch(event.request, { cache: "no-cache" })
            .then(function (response) {
                const copy = response.clone();
                caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
                return response;
            })
            .catch(function () { return caches.match(event.request); })
    );
});
