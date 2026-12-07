"use strict";

/* Хроника Дозора - асинхронная лента отчётов о вылазках */

const FEED_URL = "http://localhost:8000/api/reports";

// Период обновления (раз в 5 минут)
const REFRESH_MS = 5 * 60 * 1000;

// Сколько ждём ответа, прежде чем оборвать запрос
const REQUEST_TIMEOUT_MS = 10000;

document.addEventListener("DOMContentLoaded", () => {
    const feed = document.getElementById("feed-body");
    const status = document.getElementById("feed-status");
    const timer = document.getElementById("feed-timer");
    const refreshButton = document.getElementById("feed-refresh");
    const log = document.getElementById("reports-log");
    const logBody = document.getElementById("reports-body");

    let loadInFlight = false; // летит ли запрос прямо сейчас
    let hasData = false; // была ли хоть одна удачная загрузка
    let lastAttemptAt = 0; // момент последней попытки (для счётчика)
    let lastSnapshot = ""; // каким был последний показанный список записей
    let statusText = ""; // текст статуса без счётчика
    let statusTone = ""; // "", "ok" или "error"

    // М:СС из миллисекунд для счётчика на экране
    function formatLeft(ms) {
        const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
        return (
            Math.floor(totalSeconds / 60) +
            ":" +
            String(totalSeconds % 60).padStart(2, "0")
        );
    }

    // Переписать строку статуса. leftMs — сколько ждать следующего
    // обновления; без числа счётчик не показываем (идёт загрузка)
    function paintStatus(leftMs) {
        status.textContent = statusText;
        status.className =
            "chronicle-feed__status" +
            (statusTone ? " chronicle-feed__status--" + statusTone : "");

        // Счётчик тикает каждую секунду, поэтому находится в отдельном
        // элементе вне aria-live, чтобы скринридер не повторял его постоянно
        timer.textContent =
            typeof leftMs === "number"
                ? " · следующее обновление через " + formatLeft(leftMs)
                : "";
    }

    // Одна карточка вылазки через DOM методы. openIds - номера вылазок,
    // чья хроника развёрнута: раскрытое состояние переживает обновление
    function buildCard(report, openIds) {
        const card = document.createElement("article");
        card.className = "mission-card";

        // Шапка: название операции и дата проведения
        const head = document.createElement("header");
        head.className = "mission-card__head";

        const title = document.createElement("h3");
        title.className = "mission-card__title";
        title.textContent = report.title || "Вылазка без названия";
        head.append(title);

        const date = document.createElement("p");
        date.className = "mission-card__date";
        date.textContent = report.date || "дата не указана";
        head.append(date);

        card.append(head);

        // Длительность проведения
        if (report.duration) {
            const duration = document.createElement("p");
            duration.className = "mission-card__meta";
            duration.textContent = "Длительность: " + report.duration;
            card.append(duration);
        }

        // Участники вылазки
        const crew = document.createElement("div");
        crew.className = "mission-card__crew";
        const crewLabel = document.createElement("span");
        crewLabel.className = "mission-card__crew-label";
        crewLabel.textContent = "Участники вылазки:";
        crew.append(crewLabel);

        for (const name of report.participants || []) {
            const chip = document.createElement("span");
            chip.className = "mission-card__chip";
            chip.textContent = name;
            crew.append(chip);
        }
        card.append(crew);

        // Краткая сводка
        const summary = document.createElement("div");
        summary.className = "mission-card__summary";
        const summaryTitle = document.createElement("h4");
        summaryTitle.textContent = "Краткая сводка";
        summary.append(summaryTitle);

        const summaryList = document.createElement("ul");
        for (const item of report.summary || []) {
            const li = document.createElement("li");
            li.textContent = item;
            summaryList.append(li);
        }
        summary.append(summaryList);
        card.append(summary);

        /* Хроника в нестрогом стиле
           Строки, начинающиеся с "## ", становятся подзаголовками,
           всё остальное пишется абзацами. Свёрнута в details */
        if (Array.isArray(report.chronicle) && report.chronicle.length > 0) {
            const chronicle = document.createElement("details");
            chronicle.className = "mission-card__chronicle";
            chronicle.dataset.reportId = String(report.id);
            chronicle.open = openIds.has(String(report.id));

            const summaryLine = document.createElement("summary");
            summaryLine.textContent = "Хроника вылазки";
            chronicle.append(summaryLine);

            for (const line of report.chronicle) {
                if (line.startsWith("## ")) {
                    const heading = document.createElement("h5");
                    heading.textContent = line.slice(3);
                    chronicle.append(heading);
                } else {
                    const paragraph = document.createElement("p");
                    paragraph.textContent = line;
                    chronicle.append(paragraph);
                }
            }
            card.append(chronicle);
        }

        return card;
    }

    // Строка журнала: одна вылазка - одна строка таблицы
    function buildLogRow(report) {
        const row = document.createElement("tr");

        const participants = Array.isArray(report.participants)
            ? report.participants.join(", ")
            : "";

        // [класс выравнивания, текст] в порядке колонок журнала
        const cells = [
            ["ta-l", report.title || "Вылазка без названия"],
            ["ta-c", report.date || "дата не указана"],
            ["ta-r", report.duration || "—"],
            ["ta-l", participants || "—"],
        ];

        for (const [align, text] of cells) {
            const cell = document.createElement("td");
            cell.className = align;
            cell.textContent = text;
            row.append(cell);
        }

        return row;
    }

    // Журнал показываем, только когда есть что показывать
    function renderLog(reports) {
        log.hidden = reports.length === 0;
        logBody.replaceChildren();

        for (const report of reports) {
            logBody.append(buildLogRow(report));
        }
    }

    function renderReports(reports) {
        // Какие хроники были развёрнуты, чтобы вернуть их в том же виде
        const openIds = new Set(
            Array.from(
                feed.querySelectorAll(".mission-card__chronicle[open]"),
                (details) => details.dataset.reportId,
            ),
        );

        feed.replaceChildren(); // долой старые карточки!
        renderLog(reports);

        if (reports.length === 0) {
            const empty = document.createElement("p");
            empty.className = "chronicle-feed__empty";
            empty.textContent = "Записей пока нет — Разведчики ещё в поле.";
            feed.append(empty);
            return;
        }

        for (const report of reports) {
            feed.append(buildCard(report, openIds));
        }
    }

    /* Главная функция загрузки отчётов */
    async function loadReports() {
        if (loadInFlight) return; // если запрос уже летит, то второй не нужен
        loadInFlight = true;
        lastAttemptAt = Date.now();

        statusText = hasData ? "Обновляем записи…" : "Запрашиваем записи с сервера…";
        statusTone = "";
        paintStatus();

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

        try {
            const response = await fetch(FEED_URL, { signal: controller.signal });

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
            const reports = data && data.reports;
            if (
                !Array.isArray(reports) ||
                reports.some(
                    (report) => report === null || typeof report !== "object",
                )
            ) {
                throw new Error("сервер прислал неожиданный формат данных");
            }

            // Перерисовываем только если записи действительно изменились
            const snapshot = JSON.stringify(reports);
            const changed = snapshot !== lastSnapshot;
            if (changed) {
                renderReports(reports);
                lastSnapshot = snapshot;
            }

            hasData = true;
            statusText =
                (changed
                    ? "Записи обновлены в "
                    : "Записи без изменений — проверено в ") +
                new Date().toLocaleTimeString("ru-RU");
            statusTone = "ok";
        } catch (error) {
            // Сюда приводит любой throw выше или отказ сети
            let reason;
            if (error.name === "AbortError") {
                reason = "сервер молчал дольше " + REQUEST_TIMEOUT_MS / 1000 + " секунд";
            } else if (error instanceof TypeError) {
                // fetch бросает TypeError, когда сервер недоступен
                reason = "сервер недоступен";
            } else {
                reason = error.message || "сеть недоступна";
            }
            statusText =
                "Не вышло получить записи: " + reason;
            statusTone = "error";
            // старые карточки не трогаем при обрыве
        } finally {
            clearTimeout(timeoutId); // будильник больше не нужен
            loadInFlight = false;
        }

        // Показываем итог сразу, не дожидаясь секундного таймера
        paintStatus(REFRESH_MS - (Date.now() - lastAttemptAt));
    }

    // Периодичность
    setInterval(loadReports, REFRESH_MS);

    // Секундный таймер: переписывает счётчик "осталось М:СС".
    setInterval(() => {
        if (document.hidden || loadInFlight) return;
        paintStatus(REFRESH_MS - (Date.now() - lastAttemptAt));
    }, 1000);

    // Проверяем часы после сворачивания вкладки
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden && Date.now() - lastAttemptAt >= REFRESH_MS) {
            loadReports();
        }
    });

    // Кнопка "Обновить сейчас"
    refreshButton.addEventListener("click", loadReports);

    // Первый запрос идёт сразу при открытии
    loadReports();
});
