"use strict";

/* Главная страница - число миссий в Хронике берём с сервера */

const REPORTS_URL = "http://localhost:8000/api/reports";

// Сколько ждём ответа, прежде чем оборвать запрос
const REQUEST_TIMEOUT_MS = 10000;

document.addEventListener("DOMContentLoaded", async () => {
    const counter = document.getElementById("stat-missions");

    // Таймаут: если сервер молчит, запрос отменяем сами
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        const response = await fetch(REPORTS_URL, { signal: controller.signal });

        // Смотрим, нормальный ли ответ, если нет - выдаём ошибку и принесённый код
        if (!response.ok) {
            throw new Error("сервер ответил " + response.status);
        }

        let data;
        try {
            data = await response.json();
        } catch (error) {
            if (error.name === "AbortError") throw error;
            throw new Error("сервер прислал не JSON");
        }

        // Ждём объект с массивом записей; всё остальное не показываем
        if (!data || !Array.isArray(data.reports)) {
            throw new Error("сервер прислал неожиданный формат данных");
        }

        counter.textContent = data.reports.length;
    } catch (error) {
        /* Сервер не подняли или прислал ерунду - остаётся запасное число
           из HTML. На Главной нет строки статуса, поэтому причину пишем
           в консоль */
        console.warn("Число миссий оставлено запасным:", error);
    } finally {
        clearTimeout(timeoutId); // будильник больше не нужен
    }
});
