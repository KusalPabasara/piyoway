'use client';

import { useEffect } from 'react';

const STORAGE_KEY = 'piyoway-safe-render';

const isAndroidRiskDevice = () => {
    const ua = navigator.userAgent.toLowerCase();
    const isAndroid = /android/.test(ua);
    if (!isAndroid) return false;

    const isSamsungBrowser = /samsungbrowser/.test(ua);
    const isAndroidWebView = /;\s?wv\)|\bwv\b/.test(ua) || (/version\/\d+/.test(ua) && /chrome\//.test(ua));
    const lowMemory = typeof (navigator as Navigator & { deviceMemory?: number }).deviceMemory === 'number'
        ? ((navigator as Navigator & { deviceMemory?: number }).deviceMemory || 0) <= 4
        : false;
    const lowCores = typeof navigator.hardwareConcurrency === 'number'
        ? navigator.hardwareConcurrency <= 6
        : false;

    const noBackdropSupport = typeof window.CSS !== 'undefined'
        ? !(window.CSS.supports('backdrop-filter: blur(1px)') || window.CSS.supports('-webkit-backdrop-filter: blur(1px)'))
        : false;

    return isSamsungBrowser || isAndroidWebView || lowMemory || lowCores || noBackdropSupport;
};

const shouldEnableSafeRender = () => {
    const params = new URLSearchParams(window.location.search);
    const queryOverride = params.get('safeRender');
    if (queryOverride === '1') return true;
    if (queryOverride === '0') return false;

    const savedPreference = window.localStorage.getItem(STORAGE_KEY);
    if (savedPreference === 'on') return true;
    if (savedPreference === 'off') return false;

    return isAndroidRiskDevice();
};

export const RenderStabilityMode = () => {
    useEffect(() => {
        const html = document.documentElement;
        const body = document.body;

        if (!shouldEnableSafeRender()) {
            html.classList.remove('reduced-effects');
            body.classList.remove('reduced-effects');
            return;
        }

        html.classList.add('reduced-effects');
        body.classList.add('reduced-effects');
    }, []);

    return null;
};
