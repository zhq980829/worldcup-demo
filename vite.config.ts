import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from "vite-tsconfig-paths";
import { traeBadgePlugin } from 'vite-plugin-trae-solo-badge';
import matchHandler from "./api/match";
import chatHandler from "./api/chat";
import posterVisualHandler from "./api/poster-visual";
import healthHandler from "./api/health";

function localApiPlugin(): Plugin {
  return {
    name: "local-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/api/")) {
          next();
          return;
        }

        const pathname = req.url.split("?")[0];
        const handler =
          pathname === "/api/match"
            ? matchHandler
            : pathname === "/api/chat"
              ? chatHandler
              : pathname === "/api/poster-visual"
                ? posterVisualHandler
                : pathname === "/api/health"
                  ? healthHandler
                  : null;
        if (!handler) {
          next();
          return;
        }

        let raw = "";
        req.on("data", (chunk) => {
          raw += chunk;
        });
        req.on("end", async () => {
          const apiReq = req as typeof req & { body?: unknown };
          try {
            apiReq.body = raw ? JSON.parse(raw) : {};
          } catch {
            apiReq.body = raw;
          }

          const apiRes = {
            status(code: number) {
              res.statusCode = code;
              return apiRes;
            },
            json(payload: unknown) {
              res.setHeader("content-type", "application/json");
              res.end(JSON.stringify(payload));
            },
            setHeader(name: string, value: string) {
              res.setHeader(name, value);
            },
            end(payload?: unknown) {
              res.end(payload);
            },
          };

          try {
            await handler(apiReq, apiRes);
          } catch (error) {
            res.statusCode = 500;
            res.setHeader("content-type", "application/json");
            res.end(JSON.stringify({ error: error instanceof Error ? error.message : "Local API failed" }));
          }
        });
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  Object.assign(process.env, env);

  return {
    build: {
      sourcemap: false,
    },
    plugins: [
      localApiPlugin(),
      react({
        babel: {
          plugins: [
            'react-dev-locator',
          ],
        },
      }),
      traeBadgePlugin({
        variant: 'dark',
        position: 'bottom-right',
        prodOnly: true,
        clickable: true,
        clickUrl: 'https://www.trae.ai/solo?showJoin=1',
        autoTheme: true,
        autoThemeTarget: '#root'
      }), 
      tsconfigPaths()
    ],
  };
})
