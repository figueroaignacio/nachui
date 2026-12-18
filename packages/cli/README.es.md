# NachUI CLI

[English](./README.md) | [Español]

Agrega componentes de NachUI a tu proyecto como archivos de código. Prepara los tokens del tema, copia cada componente con los archivos compartidos que importa y los mantiene al día. El código vive en tu repositorio, así que puedes leerlo y cambiarlo.

Hecho con [Commander](https://github.com/tj/commander.js), [@clack/prompts](https://github.com/natemoo-re/clack), [Kleur](https://github.com/lukeed/kleur) y [Zod](https://zod.dev/).

## Uso

Puedes ejecutar el CLI directamente a través de `npx` (o tu gestor de paquetes preferido) sin necesidad de instalarlo globalmente.

```bash
# Preparar los tokens del tema, nachui.json y lib/cn.ts
npx nachui init

# Agregar componentes con los archivos compartidos que importan
npx nachui add button hybrids/confirm

# Listar todos los componentes que puedes agregar
npx nachui list

# Reemplazar un componente instalado por su última versión
npx nachui update button

# Borrar el archivo de un componente instalado
npx nachui remove button
```

`add` guarda cada archivo en `<baseDir>/<carpeta>/<nombre>`, con la misma estructura que el código de NachUI (`components/`, `layout/`, `ai/`, `hybrids/`, `icons/`, `lib/`), así los imports relativos como `../lib/cn` se resuelven. `baseDir` está en `nachui.json` y por defecto es `src`.

Flags: `add --overwrite` reemplaza los archivos que difieren de la versión del registro. `--yes` omite las preguntas en todos los comandos y conserva los archivos que cambiaste, con una excepción: `update --yes` reemplaza el componente que nombraste. `init --yes` usa el tema por defecto (o el de `--theme`), agrega los tokens después de tus estilos e instala los paquetes de npm.

Define `NACHUI_API_URL` para usar un registro local o propio, por ejemplo `http://localhost:3001/api/v1`.

## Desarrollo

```bash
pnpm --filter nachui test         # vitest
pnpm --filter nachui check-types
pnpm --filter nachui lint
pnpm --filter nachui build
```

## Arquitectura

- `src/commands`: un archivo por comando (`init`, `add`, `list`, `update`, `remove`).
- `src/lib`: la lectura de `nachui.json`, dónde va cada archivo, las preguntas, los errores y el manejo del gestor de paquetes. El cliente del registro vive en `@nachui/registry-client`.
- `src/index.ts`: el punto de entrada, que procesa los argumentos con `commander`.
