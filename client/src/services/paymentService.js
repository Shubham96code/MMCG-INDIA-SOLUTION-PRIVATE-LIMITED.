import axios from 'axios';
import { demoPayments, isBackendUnavailableError, isInvalidHtmlResponse } from './demoStore';

const PORTAL_TOKEN_KEY = 'mmcg_portal_token';
const ADMIN_TOKEN_KEY = 'mmcg_admin_token';

const baseApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

const portalHeaders = () => {
  const token = window.localStorage.getItem(PORTAL_TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const adminHeaders = () => {
  const token = window.localStorage.getItem(ADMIN_TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const isDemoPortal = () => (window.localStorage.getItem(PORTAL_TOKEN_KEY) || '').startsWith('demo-portal:');
const isDemoAdmin = () => (window.localStorage.getItem(ADMIN_TOKEN_KEY) || '').startsWith('demo-admin:');

async function withFallback(isDemo, apiCall, demoCall) {
  if (isDemo) return demoCall();
  try {
    const res = await apiCall();
    if (isInvalidHtmlResponse(res)) return demoCall();
    return res.data;
  } catch (err) {
    if (isBackendUnavailableError(err)) return demoCall();
    throw err;
  }
}

export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const getPaymentConfig = async () =>
  withFallback(isDemoPortal() || isDemoAdmin(), () => baseApi.get('/payments/config'), () => demoPayments.getConfig());

// Employer-only invoice payment orders
export const createPaymentOrder = async (payload) =>
  withFallback(isDemoPortal(), () => baseApi.post('/payments/orders', { purpose: 'INVOICE', ...payload }, { headers: portalHeaders() }), () => demoPayments.createOrder(payload));
export const verifyPaymentOrder = async (payload) =>
  withFallback(isDemoPortal(), () => baseApi.post('/payments/verify', payload, { headers: portalHeaders() }), () => demoPayments.verifyOrder(payload));
export const markPaymentFailed = async (orderId, reason) =>
  withFallback(isDemoPortal(), () => baseApi.post(`/payments/orders/${orderId}/fail`, { reason }, { headers: portalHeaders() }), () => demoPayments.failOrder(orderId, reason));
export const markPaymentCancelled = async (orderId) =>
  withFallback(isDemoPortal(), () => baseApi.post(`/payments/orders/${orderId}/cancel`, {}, { headers: portalHeaders() }), () => demoPayments.cancelOrder(orderId));
export const getMyPaymentHistory = async () =>
  withFallback(isDemoPortal(), () => baseApi.get('/payments/my-history', { headers: portalHeaders() }), () => demoPayments.getMyHistory());
export const requestPaymentRefund = async (orderId, payload) =>
  withFallback(isDemoPortal(), () => baseApi.post(`/payments/orders/${orderId}/refund-request`, payload, { headers: portalHeaders() }), () => demoPayments.requestRefund(orderId, payload));

// Equal 4-Founder SUPER_ADMIN Company Invoices, Razorpay & Bank Transfer Management
export const getAdminPaymentsOverview = async () =>
  withFallback(isDemoAdmin(), () => baseApi.get('/payments/admin/overview', { headers: adminHeaders() }), () => demoPayments.adminOverview());
export const listAdminPaymentOrders = async (params = {}) =>
  (await withFallback(isDemoAdmin(), () => baseApi.get('/payments/admin/orders', { params, headers: adminHeaders() }), () => ({ orders: demoPayments.adminListOrders(params) }))).orders;
export const listAdminInvoices = async () =>
  (await withFallback(isDemoAdmin(), () => baseApi.get('/payments/admin/invoices', { headers: adminHeaders() }), () => ({ invoices: demoPayments.adminListInvoices() }))).invoices;
export const createAdminInvoice = async (payload) =>
  (await withFallback(isDemoAdmin(), () => baseApi.post('/payments/admin/invoices', { payerType: 'CORPORATE', ...payload }, { headers: adminHeaders() }), () => ({ invoice: demoPayments.adminCreateInvoice(payload) }))).invoice;
export const recordAdminBankTransfer = async (invoiceId, payload) =>
  withFallback(isDemoAdmin(), () => baseApi.post(`/payments/admin/invoices/${invoiceId}/bank-transfer`, payload, { headers: adminHeaders() }), () => demoPayments.adminRecordBankTransfer(invoiceId, payload));
export const recordAdminInvoiceAdjustment = async (invoiceId, payload) =>
  (await withFallback(isDemoAdmin(), () => baseApi.post(`/payments/admin/invoices/${invoiceId}/adjustment`, payload, { headers: adminHeaders() }), () => ({ invoice: demoPayments.adminRecordAdjustment(invoiceId, payload) }))).invoice;
export const initiateAdminRefund = async (orderId, payload) =>
  (await withFallback(isDemoAdmin(), () => baseApi.post(`/payments/admin/orders/${orderId}/refund`, payload, { headers: adminHeaders() }), () => ({ order: demoPayments.adminInitiateRefund(orderId, payload) }))).order;

export const exportPaymentsCsv = async () => {
  if (isDemoAdmin()) { demoPayments.exportCsv(); return; }
  try {
    const res = await baseApi.get('/payments/admin/export/csv', { headers: adminHeaders(), responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `mmcg-company-payments-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    if (isBackendUnavailableError(err)) { demoPayments.exportCsv(); return; }
    throw err;
  }
};
