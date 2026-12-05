import {
  RESET_AUTH,
  SET_AUTH_ERROR,
  SET_AUTH_LOADING,
  SET_AUTH_RE_LOGIN_CODE,
  SET_AUTH_USER,
  SET_AUTHENTICATED,
} from './authActionTypes';
import type { AuthAction } from './authActions';

export interface AuthState {
  user: string | null;
  reLoginCode: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export const initialAuthState: AuthState = {
  user: null,
  reLoginCode: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

export function authReducer(
  state: AuthState = initialAuthState,
  action: AuthAction,
): AuthState {
  switch (action.type) {
    case SET_AUTH_USER:
      return {
        ...state,
        user: action.payload,
      };

    case SET_AUTH_RE_LOGIN_CODE:
      return {
        ...state,
        reLoginCode: action.payload,
      };

    case SET_AUTHENTICATED:
      return {
        ...state,
        isAuthenticated: action.payload,
      };

    case SET_AUTH_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };

    case SET_AUTH_ERROR:
      return {
        ...state,
        error: action.payload,
      };

    case RESET_AUTH:
      return initialAuthState;

    default:
      return state;
  }
}
