"use strict";

/* Справочник подклассов D&D 5e */
const SUBCLASSES = {
    Бард: [
        "Коллегия доблести",
        "Коллегия знаний",
        "Коллегия мечей",
        "Коллегия очарования",
        "Коллегия шёпотов",
        "Коллегия красноречия",
        "Коллегия созиданий",
        "Коллегия духов",
    ],
    Варвар: [
        "Путь берсерка",
        "Путь тотемного воина",
        "Путь бушующего в бою",
        "Путь буревестника",
        "Путь предка-хранителя",
        "Путь фанатика",
        "Путь дикой магии",
        "Путь зверя",
        "Путь великана",
    ],
    Воин: [
        "Мастер боевых искусств",
        "Мистический рыцарь",
        "Чемпион",
        "Рыцарь Пурпурного дракона",
        "Кавалерист",
        "Мистический лучник",
        "Самурай",
        "Рыцарь эха",
    ],
    Волшебник: [
        "Школа Воплощения",
        "Школа Вызова",
        "Школа Иллюзии",
        "Школа Некромантии",
        "Школа Ограждения",
        "Школа Очарования",
        "Школа Преобразования",
        "Школа Прорицания",
        "Военная магия",
        "Школа хронургии",
        "Школа гравитургии",
        "Орден писцов",
        "Песнь клинка",
    ],
    Друид: [
        "Круг земли",
        "Круг луны",
        "Круг пастыря",
        "Круг снов",
        "Круг дикого огня",
        "Круг звёзд",
        "Круг спор",
    ],
    Жрец: [
        "Домен бури",
        "Домен войны",
        "Домен жизни",
        "Домен знаний",
        "Домен обмана",
        "Домен природы",
        "Домен света",
        "Домен смерти",
        "Домен магии",
    ],
    Изобретатель: [
        "Алхимик",
        "Артиллерист",
        "Боевой кузнец",
        "Бронник"
    ],
    Колдун: [
        "Архифея",
        "Исчадие",
        "Великий Древний",
        "Бессмертный",
        "Ведьмовской клинок",
        "Небожитель",
        "Бездонный",
        "Гений",
        "Нежить",
    ],
    Монах: [
        "Путь открытой ладони",
        "Путь тени",
        "Путь четырёх стихий",
        "Путь долгой смерти",
        "Путь кэнсэя",
        "Путь пьяного мастера",
        "Путь солнечной души",
        "Путь астрального тела",
        "Путь милосердия",
        "Путь восходящего дракона",
    ],
    Паладин: [
        "Клятва преданности",
        "Клятва древних",
        "Клятва мести",
        "Клятвопреступник",
        "Клятва короны",
        "Клятва искупления",
        "Клятва покорения",
        "Клятва славы",
    ],
    Плут: [
        "Вор",
        "Убийца",
        "Мистический ловкач",
        "Дуэлянт",
        "Комбинатор",
        "Скаут",
        "Сыщик",
        "Фантом",
        "Клинок души",
    ],
    Следопыт: [
        "Охотник",
        "Повелитель зверей",
        "Странник горизонта",
        "Сумрачный охотник",
        "Убийца чудовищ",
        "Странник фей",
        "Хранитель роя",
        "Наездник на дрейке",
    ],
    Чародей: [
        "Наследие драконьей крови",
        "Дикая магия",
        "Божественная душа",
        "Теневая магия",
        "Штормовое колдовство",
        "Аберрантный разум",
        "Заводная душа",
        "Лунное чародейство",
    ],
};

class WatchApplication {
    // Счётчик заявок
    static counter = 0;

    // Стартовый уровень кампании
    static START_LEVEL = 7;

    constructor(data) {
        WatchApplication.counter += 1;
        this.id = WatchApplication.counter; // номер заявки
        this.heroName = data.heroName;
        this.charClass = data.charClass; // выпадающий список классов
        this.charSubclass = data.charSubclass; // список подклассов
        this.level = WatchApplication.START_LEVEL;
        this.experience = data.experience; // радиокнопки
        this.sessionsPerMonth = Number(data.sessionsPerMonth); // ползунок
        this.email = data.email;
        this.story = (data.story || "").trim() || "—"; // многострочное поле
        this.consent = data.consent === "on"; // галочка согласия
        this.submittedAt = new Date(); // время отправки
    }

    printToConsole() {
        const rootStyles = getComputedStyle(document.documentElement);
        const amethyst = rootStyles.getPropertyValue("--amethyst").trim();
        const gold = rootStyles.getPropertyValue("--gold").trim();

        console.log(
            "%cАметистовый дозор — новая заявка",
            "color: " + gold + "; font-size: 16px; font-weight: bold;",
        );
        console.log(
            "%cЗаявка №" + this.id + " от " + this.submittedAt.toLocaleString("ru-RU"),
            "color: " + amethyst + ";",
        );

        console.table({
            "Имя героя": this.heroName,
            Класс: this.charClass,
            Подкласс: this.charSubclass,
            Уровень: this.level,
            Опыт: this.experience,
            "Сессий в месяц": this.sessionsPerMonth,
            Почта: this.email,
            Предыстория: this.story,
            "Согласие на обработку": this.consent ? "дано" : "нет",
        });
    }
}

/* ================================================================
   Связка формы и сценария
   ================================================================ */
document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector(".application-form");
    const charClassSelect = form.elements.charClass;
    const subclassSelect = form.elements.charSubclass;
    const range = form.elements.sessionsPerMonth;
    const rangeOutput = document.getElementById("sessions-output");
    const status = document.getElementById("form-status");
    const submitButton = form.querySelector(".application-form__submit");
    const storyField = form.elements.story;

    const APPLY_URL = "http://localhost:8000/api/apply";
    const REQUEST_TIMEOUT_MS = 10000; // ждём ответ сервера не дольше 10 секунд

    // Перестроить список подклассов по выбранному классу
    function renderSubclasses(subclasses) {
        const ready = subclasses.length > 0;

        subclassSelect.innerHTML = "";
        const placeholder = new Option(
            ready ? "Выберите подкласс" : "Сначала выберите класс",
            "",
        );
        placeholder.disabled = true; // заглушку нельзя выбрать
        placeholder.selected = true; // показывается в закрытом поле
        placeholder.hidden = true; // Показывать заглушку не нужно
        subclassSelect.append(placeholder);

        for (const name of subclasses) {
            subclassSelect.append(new Option(name, name));
        }
        subclassSelect.disabled = !ready;
    }

    /* Исправление бага, при котором после выбора чего-то в списке
         подсветка не сбрасывалась */
    function resetFocusAfterMouseChoice(select) {
        let chosenByMouse = false;

        select.addEventListener("pointerdown", () => {
            chosenByMouse = true;
        });
        select.addEventListener("keydown", () => {
            chosenByMouse = false;
        });
        select.addEventListener("change", () => {
            if (chosenByMouse) select.blur();
            chosenByMouse = false;
        });
    }

    /* Проверка по мере ввода. */

    // Подсказки уже лежат в HTML
    const hints = {
        heroName: document.getElementById("hero-name-hint"),
        charClass: document.getElementById("char-class-hint"),
        charSubclass: document.getElementById("char-subclass-hint"),
        experience: document.getElementById("experience-hint"),
        email: document.getElementById("email-hint"),
        story: document.getElementById("story-hint"),
        consent: document.getElementById("consent-hint"),
    };

    // Поля, привязанные к подсказкам
    const fields = {
        heroName: form.elements.heroName,
        charClass: charClassSelect,
        charSubclass: subclassSelect,
        experience: form.elements.experience, // радиогруппа (RadioNodeList)
        email: form.elements.email,
        consent: form.elements.consent,
    };

    // Подкласс уже трогали: тогда после смены класса ругаемся на него сразу
    let subclassTouched = false;

    function showHint(name, text, isError) {
        const hint = hints[name];
        hint.hidden = false;
        hint.textContent = text;
        hint.classList.toggle("application-form__hint--error", isError);
    }

    function hideHint(name) {
        hints[name].hidden = true;
    }

    // Одна проверка возвращает текст подсказки или null (всё хорошо)
    const checks = {
        heroName(field) {
            const value = field.value.trim();
            if (value === "") {
                return "Впишите имя героя — например, Космический Хомяк Бу";
            }
            if (value.length < field.minLength) {
                return (
                    "Имя коротковато: минимум " +
                    field.minLength +
                    " символа, сейчас " +
                    value.length
                );
            }
            return null;
        },
        charClass(field) {
            if (field.value === "") return "Выберите класс героя";
            return null;
        },
        charSubclass(field) {
            if (field.disabled) {
                return "Сначала выберите класс — подкласс подтянется сам";
            }
            if (field.value === "") return "Теперь выберите подкласс";
            return null;
        },
        experience(radios) {
            if (radios.value === "") return "Отметьте опыт в настольных ролёвках";
            return null;
        },
        email(field) {
            if (field.value === "") return "Нужна почта: туда придёт ответ Дозора";
            if (field.validity.typeMismatch) {
                return "Проверьте адрес: например, hero@example.com";
            }
            return null;
        },
        consent(field) {
            if (!field.checked) return "Без согласия Дозор не примет заявку";
            return null;
        },
    };

    // Проверить одно поле и показать или убрать подсказку
    function validateField(name) {
        const problem = checks[name](fields[name]);
        if (problem === null) {
            hideHint(name);
            return true;
        }
        showHint(name, problem, true);
        return false;
    }

    // Живые подписки
    fields.heroName.addEventListener("input", () => {
        validateField("heroName");
    });

    fields.email.addEventListener("input", () => {
        validateField("email");
    });

    // Счётчик символов предыстории
    storyField.addEventListener("input", () => {
        if (storyField.value === "") {
            hideHint("story");
            return;
        }
        const left = storyField.maxLength - storyField.value.length;
        showHint(
            "story",
            left > 0
                ? "Осталось символов: " + left
                : "Лимит достигнут: " +
                  storyField.maxLength +
                  " из " +
                  storyField.maxLength,
            false,
        );
    });

    // Смена класса: каскад подклассов + пересчёт обеих подсказок
    charClassSelect.addEventListener("change", () => {
        renderSubclasses(SUBCLASSES[charClassSelect.value] || []);
        validateField("charClass");
        if (subclassTouched) validateField("charSubclass");
    });

    subclassSelect.addEventListener("change", () => {
        subclassTouched = true;
        validateField("charSubclass");
    });

    // Радиогруппа: подписка нужна на каждую кнопку отдельно
    for (const radio of fields.experience) {
        radio.addEventListener("change", () => {
            validateField("experience");
        });
    }

    fields.consent.addEventListener("change", () => {
        validateField("consent");
    });

    // Снять фокус с поля после выбора мышью (наследие ЛР4)
    resetFocusAfterMouseChoice(charClassSelect);
    resetFocusAfterMouseChoice(subclassSelect);

    // Закраска линии ползунка до бегунка
    function paintRangeTrack() {
        const pct = ((range.value - range.min) / (range.max - range.min)) * 100;
        range.style.setProperty("--fill", pct + "%");
    }

    // Ползунок про готовность играть, число и закраска линии
    range.addEventListener("input", () => {
        rangeOutput.textContent = range.value;
        paintRangeTrack();
    });
    paintRangeTrack(); // стартовая закраска

    /* Отправка POST запроса на сервер после валидации */
    form.addEventListener("submit", async (event) => {
        event.preventDefault(); // валидация и отправка — наши

        // Кнопка «Отправить» — просьба проверить всё разом:
        // показываем все подсказки, а подкласс с этого момента проверяем всегда
        subclassTouched = true;

        // Порядок обхода
        const order = [
            "heroName",
            "charClass",
            "charSubclass",
            "experience",
            "email",
            "consent",
        ];
        let firstInvalid = null;

        for (const name of order) {
            const ok = validateField(name);
            if (!ok && firstInvalid === null) {
                // куда навести курсор: у радиогруппы - первая кнопка
                firstInvalid =
                    name === "experience" ? fields.experience[0] : fields[name];
            }
        }

        if (firstInvalid !== null) {
            firstInvalid.focus();
            status.hidden = false;
            status.className =
                "application-form__status application-form__status--error";
            status.textContent =
                "Заявка не ушла; подсказали, что поправить.";
            return;
        }

        // Форма валидна: собираем данные и печатаем объект
        const data = Object.fromEntries(new FormData(form));
        const application = new WatchApplication(data);
        application.printToConsole();

        submitButton.disabled = true; // защита от двойной отправки
        status.hidden = false;
        status.className = "application-form__status";
        status.textContent = "Отправляем заявку на сервер...";

        // Таймаут: если сервер молчит, запрос отменяем сами
        const controller = new AbortController();
        const timeoutId = setTimeout(
            () => controller.abort(),
            REQUEST_TIMEOUT_MS,
        );

        try {
            const response = await fetch(APPLY_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(application),
                signal: controller.signal,
            });

            if (!response.ok) {
                throw new Error("сервер ответил " + response.status);
            }

            let answer = null;
            try {
                answer = await response.json();
            } catch (error) {
                if (error.name === "AbortError") throw error;
            }

            status.className =
                "application-form__status application-form__status--ok";
            status.textContent =
                "Заявка №" +
                application.id +
                " ушла на сервер: " +
                ((answer && answer.receipt) || "принято");

            form.reset();
            renderSubclasses([]);
            rangeOutput.textContent = range.value;
            paintRangeTrack();
            subclassTouched = false;
            for (const name of Object.keys(hints)) hideHint(name);
        } catch (error) {
            // Заявка не ушла - возвращаем номер в очередь
            WatchApplication.counter -= 1;

            // Если сервер не подняли или оборвалась сеть, заявка не потеряется
            let reason;
            if (error.name === "AbortError") {
                reason =
                    "сервер молчал дольше " +
                    REQUEST_TIMEOUT_MS / 1000 +
                    " секунд";
            } else if (error instanceof TypeError) {
                reason = "сервер недоступен";
            } else {
                reason = error.message || "сеть недоступна";
            }
            status.className =
                "application-form__status application-form__status--error";
            status.textContent =
                "Сервер Дозора не отвечает (" +
                reason +
                "). Заявка №" +
                application.id +
                " не потерялась, попробуйте ещё раз.";
        } finally {
            clearTimeout(timeoutId);
            submitButton.disabled = false;
        }
    });
});
