# nachui-mcp

[English](./README.md) | [Español]

El servidor MCP de NachUI. Le da a tu agente el registro de componentes, la documentación y los temas como herramientas de solo lectura, así lee el código real de un componente antes de escribir nada en lugar de adivinar cómo es.

## Configuración

Agregalo a tu cliente MCP. Para Claude Code, Cursor y la mayoría, es una entrada en `mcp.json`:

```json
{
  "mcpServers": {
    "nachui": {
      "command": "npx",
      "args": ["-y", "nachui-mcp"]
    }
  }
}
```

Con Claude Code también podés correr `claude mcp add nachui -- npx -y nachui-mcp`.

Si tu cliente pide una URL en lugar de un comando, la API de NachUI sirve las mismas herramientas por Streamable HTTP en `https://api-nach-ui.vercel.app/api/v1/mcp`.

## Herramientas

| Herramienta       | Qué devuelve                                                                                    |
| ----------------- | ----------------------------------------------------------------------------------------------- |
| `list_components` | Todos los componentes, agrupados por familia, con los paquetes de npm que necesitan.            |
| `get_component`   | El código de un componente y cada archivo del registro que importa, con su ruta de instalación. |
| `search_docs`     | Las secciones de la documentación que mejor responden una búsqueda, en inglés o en español.     |
| `get_doc`         | Una página completa de la documentación en markdown, o una sola sección.                        |
| `list_docs`       | Todas las páginas de la documentación con su slug y descripción.                                |
| `get_theme`       | La hoja de estilos del tema con los tokens, el helper `cn` y un `nachui.json` inicial.          |

También expone cada página de la documentación como recurso (`nachui://docs/{locale}/{slug}`), cada componente (`nachui://components/{family}/{name}`) y dos prompts: `build-with-nachui` y `add-component`.

## Variables de entorno

| Variable          | Por defecto                             | A qué apunta          |
| ----------------- | --------------------------------------- | --------------------- |
| `NACHUI_API_URL`  | `https://api-nach-ui.vercel.app/api/v1` | La API del registro.  |
| `NACHUI_SITE_URL` | `https://nachui.tech`                   | El sitio de los docs. |

Para usarlo contra tu copia local: `NACHUI_API_URL=http://localhost:3001/api/v1 NACHUI_SITE_URL=http://localhost:3000`.

## Desarrollo

```bash
pnpm --filter nachui-mcp test      # tests, incluido un cliente y un servidor completos en memoria
pnpm --filter nachui-mcp build     # dist/cli.js (el bin) y dist/index.{js,cjs} (la librería)
pnpm --filter nachui-mcp inspect   # compila y abre el MCP Inspector contra el servidor
```

El servidor es una factory, `createNachuiServer(sources, { siteUrl })`. El bin publicado lo conecta a fuentes HTTP; la API de NachUI lo conecta a su propia base de datos para el endpoint remoto. Los logs van a stderr, porque stdout lleva el protocolo.
