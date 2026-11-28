import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/modules/identity/auth/redux/slice";
import variationsReducer from "@/modules/catalog/variations/redux/slice";
import paddlePlansReducer from "@/modules/catalog/paddle-plans/redux/slice";

export const store = configureStore({
  reducer: {
    authReducer: authReducer,
    variationsReducer: variationsReducer,
    paddlePlansReducer: paddlePlansReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
