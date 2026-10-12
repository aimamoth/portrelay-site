// Google Analytics 4 with Consent Mode: nothing is stored and nothing identifies a visitor until they accept.
(function () {
  var ID = "G-GJ8YT52JQM", KEY = "yr_consent";
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  gtag("js", new Date());
  gtag("config", ID, { anonymize_ip: true });
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
  document.head.appendChild(s);

  function grant() { gtag("consent", "update", { analytics_storage: "granted" }); }
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved === "yes") return grant();
  if (saved === "no") return;

  function banner() {
    var b = document.createElement("div");
    b.setAttribute("role", "dialog");
    b.setAttribute("aria-label", "Analytics consent");
    b.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;max-width:560px;margin:0 auto;z-index:9999;background:#fff;color:#04122E;border:1px solid #DCE8F7;border-radius:16px;padding:14px 16px;box-shadow:0 8px 30px rgba(4,18,46,.18);font:14px/1.45 system-ui,sans-serif";
    b.innerHTML = '<p style="margin:0 0 10px">We would like to count visits with Google Analytics to see which pages help. It sets cookies only if you agree. You can change your mind by clearing this site\'s data.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-yes style="min-height:44px;padding:0 18px;border:0;border-radius:999px;background:#FF5A14;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer">Accept</button><button type="button" data-no style="min-height:44px;padding:0 18px;border:1px solid #04122E55;border-radius:999px;background:#fff;color:#04122E;font:600 14px system-ui,sans-serif;cursor:pointer">No thanks</button></div>';
    function done(v) { try { localStorage.setItem(KEY, v); } catch (e) {} if (v === "yes") grant(); b.remove(); }
    b.querySelector("[data-yes]").onclick = function () { done("yes"); };
    b.querySelector("[data-no]").onclick = function () { done("no"); };
    document.body.appendChild(b);
  }
  if (document.body) banner(); else document.addEventListener("DOMContentLoaded", banner);
})();
