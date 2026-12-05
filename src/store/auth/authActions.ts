import {
  RESET_AUTH,
  SET_AUTH_ERROR,
  SET_AUTH_LOADING,
  SET_AUTH_RE_LOGIN_CODE,
  SET_AUTH_USER,
  SET_AUTHENTICATED,
} from './authActionTypes';

export interface SetAuthUserAction {
  type: typeof SET_AUTH_USER;
  payload: string | null;
}

export interface SetAuthReLoginCodeAction {
  type: typeof SET_AUTH_RE_LOGIN_CODE;
  payload: string | null;
}

export interface SetAuthenticatedAction {
  type: typeof SET_AUTHENTICATED;
  payload: boolean;
}

export interface SetAuthLoadingAction {
  type: typeof SET_AUTH_LOADING;
  payload: boolean;
}

export interface SetAuthErrorAction {
  type: typeof SET_AUTH_ERROR;
  payload: string | null;
}

export interface ResetAuthAction {
  type: typeof RESET_AUTH;
}

export type AuthAction =
  | SetAuthUserAction
  | SetAuthReLoginCodeAction
  | SetAuthenticatedAction
  | SetAuthLoadingAction
  | SetAuthErrorAction
  | ResetAuthAction;

export function setAuthUser(user: string | null): SetAuthUserAction {
  return {
    type: SET_AUTH_USER,
    payload: user,
  };
}

export function setAuthReLoginCode(code: string | null): SetAuthReLoginCodeAction {
  return {
    type: SET_AUTH_RE_LOGIN_CODE,
    payload: code,
  };
}

export function setAuthenticated(isAuthenticated: boolean): SetAuthenticatedAction {
  return {
    type: SET_AUTHENTICATED,
    payload: isAuthenticated,
  };
}

export function setAuthLoading(isLoading: boolean): SetAuthLoadingAction {
  return {
    type: SET_AUTH_LOADING,
    payload: isLoading,
  };
}

export function setAuthError(error: string | null): SetAuthErrorAction {
  return {
    type: SET_AUTH_ERROR,
    payload: error,
  };
}

export function resetAuth(): ResetAuthAction {
  return {
    type: RESET_AUTH,
  };
}
