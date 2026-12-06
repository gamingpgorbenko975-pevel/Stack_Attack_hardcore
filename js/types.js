/**
 * STACK ATTACK: КОНТРАБАНДА — types.js
 * Общие константы: размер игрового экрана и режимы сложности.
 *
 * Обычный скрипт без модулей и сборщиков: берёт нужное из общего объекта
 * window.StackAttack и добавляет туда свои функции и классы.
 */
(function (SA) {
  'use strict';

  const LOGICAL_W = 640;
  const LOGICAL_H = 360;

  const DIFFICULTY_ORDER = ['easy', 'normal', 'hard'];

  const DIFFICULTIES = {
    easy: {
      id: 'easy',
      label: 'ИЗИ',
      livesLabel: '∞ ЖИЗНЕЙ',
      hint: 'Возрождение на чекпоинте',
      lives: 0,
      infinite: true,
    },
    normal: {
      id: 'normal',
      label: 'НОРМАЛ',
      livesLabel: '3 ЖИЗНИ',
      hint: 'Классический режим',
      lives: 3,
      infinite: false,
    },
    hard: {
      id: 'hard',
      label: 'ХАРД',
      livesLabel: '1 ЖИЗНЬ',
      hint: 'Одна ошибка — Game Over',
      lives: 1,
      infinite: false,
    },
  };

  Object.assign(SA, { LOGICAL_W, LOGICAL_H, DIFFICULTY_ORDER, DIFFICULTIES });
})(window.StackAttack = window.StackAttack || {});
