import api from '../../services/api';
import { TOKEN_KEY, USER_KEY } from '../../utils/constants';
import {
  LOGIN_REQUEST, LOGIN_SUCCESS, LOGIN_FAIL, LOGOUT,
  OTP_SEND_REQUEST, OTP_SEND_SUCCESS, OTP_SEND_FAIL,
  OTP_VERIFY_REQUEST, OTP_VERIFY_SUCCESS, OTP_VERIFY_FAIL,
  RESET_PASSWORD_REQUEST, RESET_PASSWORD_SUCCESS, RESET_PASSWORD_FAIL,
  CLEAR_AUTH_ERROR,
} from './authTypes';

// ─── Login ───────────────────────────────────────────────────────────────────
export const loginUser = (email, password) => async (dispatch) => {
  dispatch({ type: LOGIN_REQUEST });
  try {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify({ id: data.id, name: data.name, email: data.email }));
    dispatch({ type: LOGIN_SUCCESS, payload: { user: { id: data.id, name: data.name, email: data.email }, token: data.token } });
    return { success: true };
  } catch (error) {
    const message = error.response?.data?.message || 'Login failed. Please try again.';
    dispatch({ type: LOGIN_FAIL, payload: message });
    return { success: false, error: message };
  }
};

// ─── Logout ──────────────────────────────────────────────────────────────────
export const logoutUser = () => (dispatch) => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  dispatch({ type: LOGOUT });
};

// ─── Restore session on page reload ─────────────────────────────────────────
export const restoreSession = () => (dispatch) => {
  const token = localStorage.getItem(TOKEN_KEY);
  const user  = localStorage.getItem(USER_KEY);
  if (token && user) {
    dispatch({
      type: LOGIN_SUCCESS,
      payload: { user: JSON.parse(user), token },
    });
  }
};

// ─── Send OTP ────────────────────────────────────────────────────────────────
export const sendOtp = (email) => async (dispatch) => {
  dispatch({ type: OTP_SEND_REQUEST });
  try {
    const { data } = await api.post('/auth/send-otp', { email });
    dispatch({ type: OTP_SEND_SUCCESS, payload: data.message });
    return { success: true };
  } catch (error) {
    const message = error.response?.data?.message || 'Failed to send OTP.';
    dispatch({ type: OTP_SEND_FAIL, payload: message });
    return { success: false, error: message };
  }
};

// ─── Verify OTP ──────────────────────────────────────────────────────────────
export const verifyOtp = (email, otp) => async (dispatch) => {
  dispatch({ type: OTP_VERIFY_REQUEST });
  try {
    const { data } = await api.post('/auth/verify-otp', { email, otp });
    dispatch({ type: OTP_VERIFY_SUCCESS, payload: data.message });
    return { success: true };
  } catch (error) {
    const message = error.response?.data?.message || 'Invalid or expired OTP.';
    dispatch({ type: OTP_VERIFY_FAIL, payload: message });
    return { success: false, error: message };
  }
};

// ─── Reset Password ──────────────────────────────────────────────────────────
export const resetPassword = (email, otp, newPassword) => async (dispatch) => {
  dispatch({ type: RESET_PASSWORD_REQUEST });
  try {
    const { data } = await api.post('/auth/reset-password', { email, otp, newPassword });
    dispatch({ type: RESET_PASSWORD_SUCCESS, payload: data.message });
    return { success: true };
  } catch (error) {
    const message = error.response?.data?.message || 'Failed to reset password.';
    dispatch({ type: RESET_PASSWORD_FAIL, payload: message });
    return { success: false, error: message };
  }
};

// ─── Clear Error ─────────────────────────────────────────────────────────────
export const clearAuthError = () => ({ type: CLEAR_AUTH_ERROR });
