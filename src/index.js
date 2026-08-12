export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method;

    // Headernya
    const htmlHeader = { "content-type": "text/html;charset=UTF-8" };
    const jsonHeader = {
      "content-type": "application/json;charset=UTF-8",
      "access-control-allow-origin": "*",
    };

    // Feature: Counter Pengunjung via Cloudflare KV
    let totalViews = 0;
    if (env.VISITOR_KV) {
      const currentCount = (await env.VISITOR_KV.get("total_views")) || "0";
      totalViews = parseInt(currentCount) + 1;
      // Simpan hitungan terbaru ke KV
      ctx.waitUntil(env.VISITOR_KV.put("total_views", totalViews.toString()));
    }

    // Routing System
    switch (pathname) {
      case "/":
        return new Response(
          renderPage(
            "hozinwate.my.id",
            "Selamat datang! Website ini dikembangkan dengan Cloudflare Workers & KV Storage.",
            totalViews
          ),
          { headers: htmlHeader }
        );

      case "/about":
        return new Response(
          renderPage(
            "Tentang Kami",
            "Halaman profil & portofolio modern yang dirancang ringan, responsif, dan ultra cepat.",
            totalViews
          ),
          { headers: htmlHeader }
        );

      case "/api/info":
        return new Response(
          JSON.stringify(
            {
              status: "online",
              domain: "hozinwate.my.id",
              total_visitors: totalViews,
              timestamp: new Date().toISOString(),
              client_info: {
                ip: request.headers.get("cf-connecting-ip") || "127.0.0.1",
                country: request.headers.get("cf-ipcountry") || "Unknown",
              },
            },
            null,
            2
          ),
          { headers: jsonHeader }
        );

      default:
        return new Response(
          renderPage(
            "404 - Not Found",
            "Halaman yang kamu cari tidak ditemukan.",
            totalViews
          ),
          { status: 404, headers: htmlHeader }
        );
    }
  },
};

// UI Mobile-Friendly CSS & HTML
function renderPage(title, message, views) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>${title}</title>
  <style>
    :root {
      --bg: #090d16;
      --card-bg: #111827;
      --border: #1f2937;
      --text: #f3f4f6;
      --text-muted: #9ca3af;
      --primary: #3b82f6;
      --primary-glow: rgba(59, 130, 246, 0.2);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: var(--bg);
      color: var(--text);
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 16px;
    }
    .container {
      width: 100%;
      max-width: 440px;
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 24px 20px;
      box-shadow: 0 12px 32px rgba(0,0,0,0.4);
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .header {
      text-align: center;
    }
    .title {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 6px;
    }
    .description {
      font-size: 0.9rem;
      color: var(--text-muted);
      line-height: 1.5;
    }
    .stats-card {
      background: rgba(31, 41, 55, 0.5);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 16px;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .stats-val {
      font-size: 1.8rem;
      font-weight: 800;
      color: var(--primary);
      text-shadow: 0 0 12px var(--primary-glow);
    }
    .stats-lbl {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: var(--text-muted);
    }
    nav {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }
    nav a {
      text-decoration: none;
      color: var(--text);
      background: #1f2937;
      border: 1px solid var(--border);
      padding: 12px;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 600;
      text-align: center;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    nav a:active {
      transform: scale(0.96);
      background: var(--primary);
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 class="title">${title}</h1>
      <p class="description">${message}</p>
    </div>

    <div class="stats-card">
      <span class="stats-val">${views.toLocaleString()}</span>
      <span class="stats-lbl">Total Pengunjung</span>
    </div>

    <nav>
      <a href="/">🏠 Beranda</a>
      <a href="/about">ℹ️ About</a>
      <a href="/api/info" target="_blank">⚡ API Info</a>
      <a href="https://github.com" target="_blank">💻 GitHub</a>
    </nav>
  </div>
</body>
</html>`;
}
