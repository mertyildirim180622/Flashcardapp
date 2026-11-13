// FLASHCARD QUESTIONS — İstanbul Üniversitesi AUZEF, Türk Dili I
// Bölüm sonu soruları (yalnızca çoktan seçmeli sorusu olan bölümler: 1, 2, 3, 4, 6, 8, 9, 11, 12)
//
// Each question: id (1..N, order in the app), unit (book chapter), num (question number in that chapter),
// image (path), answer ('a'-'e'), optional choices (number of options, default 5). UNITS holds the chapter titles shown in the filter.

const UNITS = {
    1: 'İletişim Üzerine',
    2: 'Dil Üzerine',
    3: 'Dilin Birey ve Toplum Hayatındaki Yeri',
    4: 'Dil Türleri',
    6: 'Türkçenin Dil Ailesi ve Konuşulduğu Coğrafya',
    8: 'Türkçenin Ses Özellikleri',
    9: 'Türkçenin Ses Olayları',
    11: 'Türkçede Biçim Bilgisi',
    12: 'Türkçede Söz Dizimi',
};

const QUESTIONS = [
    // Ünite 1 — İletişim Üzerine
    { id: 1, unit: 1, num: 1, image: 'images/turkdili1/u01_q01.png', answer: 'c' },
    { id: 2, unit: 1, num: 2, image: 'images/turkdili1/u01_q02.png', answer: 'c' },
    { id: 3, unit: 1, num: 3, image: 'images/turkdili1/u01_q03.png', answer: 'd' },
    { id: 4, unit: 1, num: 4, image: 'images/turkdili1/u01_q04.png', answer: 'e' },
    { id: 5, unit: 1, num: 5, image: 'images/turkdili1/u01_q05.png', answer: 'b' },
    { id: 6, unit: 1, num: 6, image: 'images/turkdili1/u01_q06.png', answer: 'a' },
    { id: 7, unit: 1, num: 7, image: 'images/turkdili1/u01_q07.png', answer: 'd' },
    { id: 8, unit: 1, num: 8, image: 'images/turkdili1/u01_q08.png', answer: 'e' },
    { id: 9, unit: 1, num: 9, image: 'images/turkdili1/u01_q09.png', answer: 'a' },
    { id: 10, unit: 1, num: 10, image: 'images/turkdili1/u01_q10.png', answer: 'e' },
    // Ünite 2 — Dil Üzerine
    { id: 11, unit: 2, num: 1, image: 'images/turkdili1/u02_q01.png', answer: 'b' },
    { id: 12, unit: 2, num: 2, image: 'images/turkdili1/u02_q02.png', answer: 'c' },
    { id: 13, unit: 2, num: 3, image: 'images/turkdili1/u02_q03.png', answer: 'a' },
    { id: 14, unit: 2, num: 4, image: 'images/turkdili1/u02_q04.png', answer: 'e' },
    { id: 15, unit: 2, num: 5, image: 'images/turkdili1/u02_q05.png', answer: 'e' },
    { id: 16, unit: 2, num: 6, image: 'images/turkdili1/u02_q06.png', answer: 'a' },
    { id: 17, unit: 2, num: 7, image: 'images/turkdili1/u02_q07.png', answer: 'd' },
    { id: 18, unit: 2, num: 8, image: 'images/turkdili1/u02_q08.png', answer: 'b' },
    { id: 19, unit: 2, num: 9, image: 'images/turkdili1/u02_q09.png', answer: 'c' },
    { id: 20, unit: 2, num: 10, image: 'images/turkdili1/u02_q10.png', answer: 'd' },
    // Ünite 3 — Dilin Birey ve Toplum Hayatındaki Yeri
    { id: 21, unit: 3, num: 1, image: 'images/turkdili1/u03_q01.png', answer: 'e' },
    { id: 22, unit: 3, num: 2, image: 'images/turkdili1/u03_q02.png', answer: 'b' },
    { id: 23, unit: 3, num: 3, image: 'images/turkdili1/u03_q03.png', answer: 'd' },
    { id: 24, unit: 3, num: 4, image: 'images/turkdili1/u03_q04.png', answer: 'e' },
    { id: 25, unit: 3, num: 5, image: 'images/turkdili1/u03_q05.png', answer: 'b' },
    { id: 26, unit: 3, num: 6, image: 'images/turkdili1/u03_q06.png', answer: 'c' },
    { id: 27, unit: 3, num: 7, image: 'images/turkdili1/u03_q07.png', answer: 'a' },
    { id: 28, unit: 3, num: 8, image: 'images/turkdili1/u03_q08.png', answer: 'e' },
    { id: 29, unit: 3, num: 9, image: 'images/turkdili1/u03_q09.png', answer: 'e' },
    { id: 30, unit: 3, num: 10, image: 'images/turkdili1/u03_q10.png', answer: 'c' },
    // Ünite 4 — Dil Türleri
    { id: 31, unit: 4, num: 1, image: 'images/turkdili1/u04_q01.png', answer: 'e' },
    { id: 32, unit: 4, num: 2, image: 'images/turkdili1/u04_q02.png', answer: 'a' },
    { id: 33, unit: 4, num: 3, image: 'images/turkdili1/u04_q03.png', answer: 'c' },
    { id: 34, unit: 4, num: 4, image: 'images/turkdili1/u04_q04.png', answer: 'd' },
    { id: 35, unit: 4, num: 5, image: 'images/turkdili1/u04_q05.png', answer: 'b' },
    { id: 36, unit: 4, num: 6, image: 'images/turkdili1/u04_q06.png', answer: 'a' },
    { id: 37, unit: 4, num: 7, image: 'images/turkdili1/u04_q07.png', answer: 'c' },
    { id: 38, unit: 4, num: 8, image: 'images/turkdili1/u04_q08.png', answer: 'e' },
    { id: 39, unit: 4, num: 9, image: 'images/turkdili1/u04_q09.png', answer: 'd' },
    { id: 40, unit: 4, num: 10, image: 'images/turkdili1/u04_q10.png', answer: 'b' },
    { id: 41, unit: 4, num: 11, image: 'images/turkdili1/u04_q11.png', answer: 'd' },
    { id: 42, unit: 4, num: 12, image: 'images/turkdili1/u04_q12.png', answer: 'b' },
    { id: 43, unit: 4, num: 13, image: 'images/turkdili1/u04_q13.png', answer: 'a' },
    { id: 44, unit: 4, num: 14, image: 'images/turkdili1/u04_q14.png', answer: 'd' },
    { id: 45, unit: 4, num: 15, image: 'images/turkdili1/u04_q15.png', answer: 'c' },
    // Ünite 6 — Türkçenin Dil Ailesi ve Konuşulduğu Coğrafya
    { id: 46, unit: 6, num: 1, image: 'images/turkdili1/u06_q01.png', answer: 'c' },
    { id: 47, unit: 6, num: 2, image: 'images/turkdili1/u06_q02.png', answer: 'b' },
    { id: 48, unit: 6, num: 3, image: 'images/turkdili1/u06_q03.png', answer: 'a' },
    { id: 49, unit: 6, num: 4, image: 'images/turkdili1/u06_q04.png', answer: 'b' },
    { id: 50, unit: 6, num: 5, image: 'images/turkdili1/u06_q05.png', answer: 'b' },
    { id: 51, unit: 6, num: 6, image: 'images/turkdili1/u06_q06.png', answer: 'e' },
    { id: 52, unit: 6, num: 7, image: 'images/turkdili1/u06_q07.png', answer: 'd' },
    { id: 53, unit: 6, num: 8, image: 'images/turkdili1/u06_q08.png', answer: 'c' },
    { id: 54, unit: 6, num: 9, image: 'images/turkdili1/u06_q09.png', answer: 'a' },
    { id: 55, unit: 6, num: 10, image: 'images/turkdili1/u06_q10.png', answer: 'd' },
    // Ünite 8 — Türkçenin Ses Özellikleri
    { id: 56, unit: 8, num: 1, image: 'images/turkdili1/u08_q01.png', answer: 'd' },
    { id: 57, unit: 8, num: 2, image: 'images/turkdili1/u08_q02.png', answer: 'd' },
    { id: 58, unit: 8, num: 3, image: 'images/turkdili1/u08_q03.png', answer: 'a' },
    { id: 59, unit: 8, num: 4, image: 'images/turkdili1/u08_q04.png', answer: 'b' },
    { id: 60, unit: 8, num: 5, image: 'images/turkdili1/u08_q05.png', answer: 'e' },
    // Ünite 9 — Türkçenin Ses Olayları
    { id: 61, unit: 9, num: 1, image: 'images/turkdili1/u09_q01.png', answer: 'a' },
    { id: 62, unit: 9, num: 2, image: 'images/turkdili1/u09_q02.png', answer: 'c' },
    { id: 63, unit: 9, num: 3, image: 'images/turkdili1/u09_q03.png', answer: 'e' },
    { id: 64, unit: 9, num: 4, image: 'images/turkdili1/u09_q04.png', answer: 'a' },
    { id: 65, unit: 9, num: 5, image: 'images/turkdili1/u09_q05.png', answer: 'b', choices: 4 }, // kitapta yalnızca a-d şıkları var
    // Ünite 11 — Türkçede Biçim Bilgisi
    { id: 66, unit: 11, num: 1, image: 'images/turkdili1/u11_q01.png', answer: 'b' },
    { id: 67, unit: 11, num: 2, image: 'images/turkdili1/u11_q02.png', answer: 'a' },
    { id: 68, unit: 11, num: 3, image: 'images/turkdili1/u11_q03.png', answer: 'c' },
    { id: 69, unit: 11, num: 4, image: 'images/turkdili1/u11_q04.png', answer: 'c' },
    { id: 70, unit: 11, num: 5, image: 'images/turkdili1/u11_q05.png', answer: 'e' },
    // Ünite 12 — Türkçede Söz Dizimi
    { id: 71, unit: 12, num: 1, image: 'images/turkdili1/u12_q01.png', answer: 'b' },
    { id: 72, unit: 12, num: 2, image: 'images/turkdili1/u12_q02.png', answer: 'b' },
    { id: 73, unit: 12, num: 3, image: 'images/turkdili1/u12_q03.png', answer: 'a' },
    { id: 74, unit: 12, num: 4, image: 'images/turkdili1/u12_q04.png', answer: 'e' },
    { id: 75, unit: 12, num: 5, image: 'images/turkdili1/u12_q05.png', answer: 'd' },
];
