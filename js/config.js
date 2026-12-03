/* ==========================================================
   ShipChandler Myanmar — where the website gets its content
   ----------------------------------------------------------
   apiBase = ""   → use the mock files in content/*.json (current setup)
   apiBase = "https://api.example.com/v1"
                  → load everything from the backend instead:
                      GET  {apiBase}/site
                      GET  {apiBase}/products
                      GET  {apiBase}/ports
                      GET  {apiBase}/texts
                      POST {apiBase}/supply-requests   (the Request Supply form)
   The response formats are described in docs/CMS-API.md.
   ========================================================== */
window.SCM_CONFIG = {
  apiBase: ""
};
