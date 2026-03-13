export interface Env {}

const urls = new Map<string, string>();

function generarCodigo(): string {
  return Math.random().toString(36).substring(2, 8);
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.slice(1);

    // GET - Mostrar formulario o redirigir
    if (request.method === "GET") {
      if (path === "") {
        const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Acortador CLI</title>
            <style>
              body { font-family: Arial, sans-serif; text-align: center; margin-top: 50px; }
              input, button { padding: 10px; margin: 5px; font-size: 16px; }
              .container { max-width: 500px; margin: 0 auto; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>🔗 Acortador CLI</h1>
              <form method="POST">
                <input type="url" name="url" placeholder="URL larga (https://...)" required style="width: 100%;">
                <input type="text" name="custom" placeholder="Código personalizado (ej: menu)" style="width: 100%;">
                <button type="submit">Acortar URL</button>
              </form>
            </div>
          </body>
        </html>
        `;
        return new Response(html, {
          headers: { "Content-Type": "text/html" },
        });
      } else {
        // Redirigir si existe el código
        const destino = urls.get(path);
        if (destino) {
          return Response.redirect(destino, 302);
        }
        return new Response("❌ URL no encontrada", { status: 404 });
      }
    }

    // POST - Crear URL corta
    if (request.method === "POST") {
      const formData = await request.formData();
      const urlLarga = formData.get("url")?.toString();
      const custom = formData.get("custom")?.toString();

      if (!urlLarga) {
        return new Response("Falta la URL", { status: 400 });
      }

      // Validar URL
      try {
        new URL(urlLarga);
      } catch {
        return new Response("URL inválida", { status: 400 });
      }

      // Generar código
      let codigo = custom?.trim();
      if (codigo) {
        if (urls.has(codigo)) {
          return new Response("El código ya existe", { status: 400 });
        }
      } else {
        codigo = generarCodigo();
        while (urls.has(codigo)) {
          codigo = generarCodigo();
        }
      }

      // Guardar
      urls.set(codigo, urlLarga);

      const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>URL Creada</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; margin-top: 50px; }
            .url-box { background: #f0f0f0; padding: 20px; border-radius: 5px; margin: 20px; }
            input { padding: 10px; width: 80%; font-size: 16px; }
          </style>
        </head>
        <body>
          <h2>✅ URL Creada</h2>
          <div class="url-box">
            <input type="text" value="${url.origin}/${codigo}" readonly onclick="this.select()">
          </div>
          <p><a href="/">← Acortar otra URL</a></p>
        </body>
      </html>
      `;

      return new Response(html, {
        headers: { "Content-Type": "text/html" },
      });
    }

    return new Response("Método no permitido", { status: 405 });
  },
};