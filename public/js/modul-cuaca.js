document.addEventListener('DOMContentLoaded', () => {
    const widget = document.querySelector('#weather-widget');
    if (!widget) return;

    const statusEl = document.querySelector('#weather-status');
    const contentEl = document.querySelector('#weather-content');
    const errorEl = document.querySelector('#weather-error');
    const errorMsgEl = document.querySelector('#weather-error-msg');
    const btnRetry = document.querySelector('#btn-retry-weather');

    const tempEl = document.querySelector('#weather-temp');
    const humidityEl = document.querySelector('#weather-humidity');
    const descEl = document.querySelector('#weather-desc');
    const timeEl = document.querySelector('#weather-time');

    const getCuacaText = (code) => {
        if (code === 0) return 'Cerah';
        if (code >= 1 && code <= 3) return 'Cerah Berawan';
        if (code === 45 || code === 48) return 'Berkabut';
        if (code >= 51 && code <= 55) return 'Gerimis';
        if (code >= 61 && code <= 65) return 'Hujan';
        if (code >= 80 && code <= 82) return 'Hujan Deras';
        if (code >= 95) return 'Badai Petir';
        return 'Berawan';
    };

    const setUIState = (state, msg = '') => {
        statusEl.classList.toggle('hidden', state !== 'loading');
        contentEl.classList.toggle('hidden', state !== 'success');
        errorEl.classList.toggle('hidden', state !== 'error');
        if (state === 'error' && errorMsgEl) {
            errorMsgEl.textContent = msg; 
        }
    };

    const muatCuaca = async () => {
        setUIState('loading');

        try {
            const url =
                'https://api.open-meteo.com/v1/forecast?latitude=-8.65&longitude=115.22&current=temperature_2m,relative_humidity_2m,weather_code&timezone=Asia%2FMakassar';

            const res = await fetch(url);
            if (!res.ok) {
                throw new Error(`HTTP Error ${res.status}`);
            }

            const data = await res.json();
            const current = data.current;

            if (!current) {
                throw new Error('Format data cuaca tidak valid.');
            }

            tempEl.textContent = `${current.temperature_2m} °C`;
            humidityEl.textContent = `${current.relative_humidity_2m}%`;
            descEl.textContent = getCuacaText(current.weather_code);
            timeEl.textContent = `Diperbarui: ${new Date(current.time).toLocaleString('id-ID')}`;

            setUIState('success');
        } catch (err) {
            console.error('[WEATHER API ERROR]', err);
            setUIState('error', 'Gagal memuat data cuaca. Periksa koneksi internet.');
        }
    };

    if (btnRetry) {
        btnRetry.addEventListener('click', muatCuaca);
    }

    muatCuaca();
});