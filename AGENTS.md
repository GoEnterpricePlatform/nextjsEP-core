# Next.js module architecture

- Use `src/modules/catalog/variations` as the reference for new module features.
- Keep each feature divided into `api/`, `domain/`, and `redux/` layers. Put request functions in `api/`, shared request and response types in `domain/`, and feature state in `redux/state.ts` and `redux/slice.ts`.
- Put asynchronous operations in `redux/thunks/` with `createAsyncThunk`. Route pages and UI components should dispatch those thunks and read feature data, loading state, and errors from Redux. Keep only transient presentation state, such as open dialogs and unsubmitted field values, inside components.
- Register every new feature reducer in `src/shared/redux/store.ts`.
- Follow the API error handling and thunk rejection pattern already used in Variations. Do not add a parallel state or error-handling convention for a new module.
- When the backend lacks an endpoint required by a feature, add an authenticated handler with the same permission checks as the existing module behavior.
- Do not add unused imports, variables, callbacks, state, derived values, or response fields. Keep one-use effects direct unless a reusable callback is needed by multiple consumers or dependencies.
