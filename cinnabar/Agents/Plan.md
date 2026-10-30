Here is the updated implementation plan for your agent, targeting `cinnabar/cinnabar` as the top-level base directory.

---

### Phase 1: Configure Base Directory & Path Aliases

1. **Update `vite.config.ts` (`cinnabar/cinnabar/vite.config.ts`)**
* Import `path` from `'path'`.
* Configure `resolve.alias` with `cinnabar/cinnabar/` as the root base directory:


```typescript
import { defineConfig } from 'vite';
import react from '@vitejs.plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@engine': path.resolve(__dirname, './engine'),
      '@agents': path.resolve(__dirname, './Agents'),
    },
  },
});

```


2. **Update TypeScript Configuration (`cinnabar/cinnabar/tsconfig.json` or `tsconfig.app.json`)**
* Set `baseUrl` to `.` (pointing directly to `cinnabar/cinnabar/`).
* Add path aliases for `@/*`, `@engine/*`, and `@agents/*`:


```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@engine/*": ["engine/*"],
      "@agents/*": ["Agents/*"]
    }
  }
}

```



---

### Phase 2: Configure Workspace Auto-Imports

1. **Update Workspace Settings (`cinnabar/cinnabar/.vscode/settings.json`)**
* Ensure VS Code automatically updates import paths on file moves across the project:


```json
{
  "typescript.updateImportsOnFileMove.enabled": "always",
  "javascript.updateImportsOnFileMove.enabled": "always"
}

```



---

### Phase 3: Refactor Existing Relative Imports

1. **Convert Relative Imports to Path Aliases in `src/**`
* Replace deep relative imports (e.g., `../../components/...`) with `@/components/...` across `src/App.tsx`, `src/main.tsx`, and all files under `src/pages/`.



---

### Phase 4: Establish Barrel Exports

1. **Create Index Exports**
* Add `src/components/index.ts` and `src/pages/index.ts` to export child modules directly.
* Example (`src/pages/index.ts`):
```typescript
export { default as ProjectDashboard } from './ProjectDashboard';
export { default as StoryIndexWorkspace } from './StoryIndexWorkspace';

```





---

### Phase 5: Verification

1. **Verify TypeScript & Vite Build**
* Run the build check from `cinnabar/cinnabar`:
```bash
npm run build

```


* Ensure zero module resolution or compilation errors


