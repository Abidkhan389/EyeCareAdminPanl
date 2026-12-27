# Admin panel architecture

Angular 22, fully standalone: **no NgModules** (feature routes are `*.routes.ts` with `loadChildren`),
zone.js change detection with **OnPush** components.

## Folders
| Folder | What lives there |
|---|---|
| `src/app/core/` | App-wide plumbing: `ApiClient` + `ApiResponse<T>`, `SessionService`, RxJS operators for popups |
| `src/app/auth/` | Sign-in, `AuthService`, functional guards (`authGuard`, `roleGuard`) |
| `src/app/<feature>/` | One folder per feature: `Components/`, `Services/`, `models/`, `<feature>.routes.ts` |
| `src/app/shared/` | Reusable standalone components, directives, pipes, validators |
| `src/testing/` | `provideAppTesting()` for component and service tests |

## Rules for new and changed code
1. **Standalone components** with their own `imports: [...]`, listing only what the template uses
   (the compiler warns about unused ones: NG8113). No shared "kitchen sink" module.
2. **Dependency injection with `inject()`**, fields declared `private readonly`.
3. **OnPush** is Angular's default now; never write `ChangeDetectionStrategy.Eager`.
   State a template reads is a **signal** (`signal`, `computed`); use `input()` / `output()`
   for the inputs/outputs of components used from other templates.
4. **Subscriptions:** one-shot HTTP calls need no teardown. Anything long-lived
   (`route.params`, `queryParams`, `form.valueChanges`, `router.events`) uses
   `takeUntilDestroyed(this.destroyRef)`.
5. **Services** are `providedIn: 'root'`, use `ApiClient` by composition (never `extends`),
   and return `Observable<ApiResponse<T>>` with typed DTOs from `<feature>/models/`.
   Business failures are `success: false`, not `false`. Use `notifyFailure()` / `notifyOutcome()`
   from `core/api/api-operators.ts` for the popups the old services showed.
6. **No `any`.** Reactive forms are typed (`NonNullableFormBuilder`).
7. **Signed-in user** comes from `SessionService` — never read `localStorage` directly.
8. Templates use `@if` / `@for` / `@switch`.
9. API URLs come from `APIPaths` (`_common/constant.ts`), built from `environment.baseUrl`.

## Tests
`ng test` (Karma + Jasmine). Services are tested with `HttpTestingController` (URL, method, body,
params and how the response is mapped), components by behaviour (loads rows, shows failure,
saves the right model, closes the dialog with `true`). `provideAppTesting()` supplies the router,
HTTP testing, translate, icons and dialog stubs.
