import {
  LOGIN_REQUEST, LOGIN_SUCCESS, LOGIN_FAIL, LOGOUT,
  OTP_SEND_REQUEST, OTP_SEND_SUCCESS, OTP_SEND_FAIL,
  OTP_VERIFY_REQUEST, OTP_VERIFY_SUCCESS, OTP_VERIFY_FAIL,
  RESET_PASSWORD_REQUEST, RESET_PASSWORD_SUCCESS, RESET_PASSWORD_FAIL,
  CLEAR_AUTH_ERROR,
} from './authTypes';
import { TOKEN_KEY, USER_KEY } from '../../utils/constants';

let initialUser = null;
try {
  const loadedUser = localStorage.getItem(USER_KEY);
  if (loadedUser) initialUser = JSON.parse(loadedUser);
} catch (e) {}

const initialState = {
  loading: false,
  user: initialUser,
  token: localStorage.getItem(TOKEN_KEY) || null,
  error: null,
  otpSent: false,
  otpVerified: false,
  passwordReset: false,
};

const authReducer = (state = initialState, action) => {
  switch (action.type) {

    // ─── Login ───────────────────────────────────────────────
    case LOGIN_REQUEST:
      return { ...state, loading: true, error: null };

    case LOGIN_SUCCESS:
      return {
        ...state,
        loading: false,
        user: action.payload.user,
        token: action.payload.token,
        error: null,
      };

    case LOGIN_FAIL:
      return { ...state, loading: false, error: action.payload };

    // ─── Logout ──────────────────────────────────────────────
    case LOGOUT:
      return { ...initialState };

    // ─── Send OTP ────────────────────────────────────────────
    case OTP_SEND_REQUEST:
      return { ...state, loading: true, error: null, otpSent: false };

    case OTP_SEND_SUCCESS:
      return { ...state, loading: false, otpSent: true };

    case OTP_SEND_FAIL:
      return { ...state, loading: false, error: action.payload, otpSent: false };

    // ─── Verify OTP ──────────────────────────────────────────
    case OTP_VERIFY_REQUEST:
      return { ...state, loading: true, error: null, otpVerified: false };

    case OTP_VERIFY_SUCCESS:
      return { ...state, loading: false, otpVerified: true };

    case OTP_VERIFY_FAIL:
      return { ...state, loading: false, error: action.payload, otpVerified: false };

    // ─── Reset Password ──────────────────────────────────────
    case RESET_PASSWORD_REQUEST:
      return { ...state, loading: true, error: null, passwordReset: false };

    case RESET_PASSWORD_SUCCESS:
      return { ...state, loading: false, passwordReset: true };

    case RESET_PASSWORD_FAIL:
      return { ...state, loading: false, error: action.payload, passwordReset: false };

    // ─── Clear Error ─────────────────────────────────────────
    case CLEAR_AUTH_ERROR:
      return { ...state, error: null };

    default:
      return state;
  }
};

export default authReducer;
