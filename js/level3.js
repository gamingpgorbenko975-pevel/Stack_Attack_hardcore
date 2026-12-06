/**
 * STACK ATTACK: КОНТРАБАНДА — level3.js
 * Уровень 3 — корабль: лабиринт из 10 кают и мини-игра в трюме.
 *
 * Обычный скрипт без модулей и сборщиков: берёт нужное из общего объекта
 * window.StackAttack и добавляет туда свои функции и классы.
 */
(function (SA) {
  'use strict';

  const { sound } = SA; // audio.js
  const { createPlayer, playerHitbox, rectsOverlap, updatePlayerBody } = SA; // player-physics.js
  const {
    drawBlastDoor,
    drawCollectibleItem,
    drawCraneTrolley,
    drawHazardStripe,
    drawIndustrialLamp,
    drawPixelText,
    drawSaw,
    drawSmuggler,
    drawSpikes,
    drawWorker,
  } = SA; // sprites.js
  const { StackGrid } = SA; // stack-grid.js
  const { LOGICAL_H, LOGICAL_W } = SA; // types.js

  const FLOOR_Y = 322;

  function buildCabins() {
    return [
      // ===== 01: ГЛАВНЫЙ ШЛЮЗ (HUB + LOCKED WAREHOUSE HOLD DOOR) =====
      {
        num: 1,
        name: '01 ГЛАВНЫЙ ШЛЮЗ',
        wallBg: '#151c26',
        wallAccent: '#1f2937',
        lampColor: '#ffd27a',
        theme: 'hub',
        mapX: 0,
        mapY: 1,
        solids: [
          { x: 0, y: FLOOR_Y, w: LOGICAL_W, h: 40 },
          { x: 0, y: 0, w: 22, h: LOGICAL_H },
          { x: LOGICAL_W - 22, y: 0, w: 22, h: LOGICAL_H },
          { x: 22, y: 0, w: LOGICAL_W - 44, h: 36 },
        ],
        oneWay: [
          { x: 210, y: 232, w: 220, h: 10 },
          { x: 22, y: 182, w: 150, h: 10 },
          { x: 468, y: 182, w: 150, h: 10 },
        ],
        ladders: [
          { x: 186, y: 232, w: 20, h: 90 },
          { x: 434, y: 232, w: 20, h: 90 },
        ],
        spikes: [],
        saws: [],
        steam: [],
        sparks: [],
        guards: [],
        rats: [{ x: 350, y: FLOOR_Y, minX: 250, maxX: 430, speed: 68, facing: -1 }],
        doors: [
          // Heavy locked door to Ship Hold Minigame!
          { id: '1_hold', x: 290, y: 232, w: 60, h: 64, targetCabin: -1, targetSpawnX: 320, targetSpawnY: 320, style: 'hold' },
          // Door to 02 Кубрик (upper left)
          { id: '1_2', x: 56, y: 182, w: 34, h: 52, targetCabin: 1, targetSpawnX: 74, targetSpawnY: FLOOR_Y, style: 'door' },
          // Door to 03 Камбуз (lower right)
          { id: '1_3', x: 546, y: FLOOR_Y, w: 34, h: 52, targetCabin: 2, targetSpawnX: 74, targetSpawnY: FLOOR_Y, style: 'door' },
          // Return door from 10 Капитанская (upper right)
          { id: '1_10', x: 540, y: 182, w: 34, h: 44, targetCabin: 9, targetSpawnX: 548, targetSpawnY: FLOOR_Y, style: 'vent' },
        ],
      },

      // ===== 02: КУБРИК (CREW QUARTERS) =====
      {
        num: 2,
        name: '02 КУБРИК',
        wallBg: '#17202b',
        wallAccent: '#233040',
        lampColor: '#fde68a',
        theme: 'bunks',
        mapX: 1,
        mapY: 0,
        solids: [
          { x: 0, y: FLOOR_Y, w: LOGICAL_W, h: 40 },
          { x: 0, y: 0, w: 22, h: LOGICAL_H },
          { x: LOGICAL_W - 22, y: 0, w: 22, h: LOGICAL_H },
          { x: 22, y: 0, w: LOGICAL_W - 44, h: 36 },
        ],
        oneWay: [
          { x: 145, y: 252, w: 100, h: 10 },
          { x: 145, y: 186, w: 100, h: 10 },
          { x: 355, y: 252, w: 100, h: 10 },
          { x: 355, y: 186, w: 100, h: 10 },
          { x: 486, y: 146, w: 132, h: 10 },
        ],
        ladders: [
          { x: 250, y: 186, w: 20, h: 136 },
          { x: 458, y: 146, w: 20, h: 176 },
        ],
        spikes: [{ x: 288, y: FLOOR_Y - 10, w: 48, h: 10 }],
        saws: [],
        steam: [],
        sparks: [{ x: 162, y: 184, w: 44, period: 2.3, phase: 0.2 }],
        guards: [{ x: 400, y: FLOOR_Y, minX: 345, maxX: 525, speed: 68, facing: -1 }],
        rats: [{ x: 200, y: 252, minX: 152, maxX: 238, speed: 65, facing: 1 }],
        doors: [
          { id: '2_1', x: 56, y: FLOOR_Y, w: 34, h: 52, targetCabin: 0, targetSpawnX: 73, targetSpawnY: 182, style: 'door' },
          { id: '2_5', x: 540, y: 146, w: 34, h: 42, targetCabin: 4, targetSpawnX: 74, targetSpawnY: FLOOR_Y, style: 'vent' },
          { id: '2_4', x: 542, y: FLOOR_Y, w: 38, h: 48, targetCabin: 3, targetSpawnX: 84, targetSpawnY: 168, style: 'hatch' },
        ],
      },

      // ===== 03: КАМБУЗ (GALLEY KITCHEN) =====
      {
        num: 3,
        name: '03 КАМБУЗ',
        wallBg: '#241b16',
        wallAccent: '#33261f',
        lampColor: '#fed7aa',
        theme: 'galley',
        mapX: 1,
        mapY: 2,
        solids: [
          { x: 0, y: FLOOR_Y, w: LOGICAL_W, h: 40 },
          { x: 0, y: 0, w: 22, h: LOGICAL_H },
          { x: LOGICAL_W - 22, y: 0, w: 22, h: LOGICAL_H },
          { x: 22, y: 0, w: LOGICAL_W - 44, h: 36 },
          { x: 170, y: 274, w: 84, h: 48 }, // stove block
          { x: 360, y: 274, w: 84, h: 48 }, // counter block
        ],
        oneWay: [
          { x: 220, y: 196, w: 185, h: 10 },
          { x: 472, y: 214, w: 146, h: 10 },
        ],
        ladders: [{ x: 446, y: 214, w: 20, h: 108 }],
        oil: [
          { x: 100, y: FLOOR_Y - 2, w: 66, h: 4 },
          { x: 260, y: FLOOR_Y - 2, w: 94, h: 4 },
        ],
        spikes: [],
        saws: [{ ax: 245, ay: 152, bx: 380, by: 152, r: 14, speed: 2.1, phase: 0 }],
        steam: [
          { x: 196, y: 274, w: 22, h: 68, period: 2.3, phase: 0 },
          { x: 388, y: 274, w: 22, h: 68, period: 2.3, phase: 1.15 },
        ],
        sparks: [],
        guards: [],
        rats: [{ x: 300, y: FLOOR_Y, minX: 262, maxX: 350, speed: 80, facing: 1 }],
        doors: [
          { id: '3_1', x: 56, y: FLOOR_Y, w: 34, h: 52, targetCabin: 0, targetSpawnX: 558, targetSpawnY: FLOOR_Y, style: 'door' },
          { id: '3_6', x: 542, y: FLOOR_Y, w: 34, h: 52, targetCabin: 5, targetSpawnX: 74, targetSpawnY: FLOOR_Y, style: 'door' },
          { id: '3_4', x: 540, y: 214, w: 34, h: 44, targetCabin: 3, targetSpawnX: 318, targetSpawnY: FLOOR_Y, style: 'vent' },
        ],
      },

      // ===== 04: ПРАЧЕЧНАЯ (LAUNDRY & PIPES) =====
      {
        num: 4,
        name: '04 ПРАЧЕЧНАЯ',
        wallBg: '#122229',
        wallAccent: '#19323c',
        lampColor: '#a5f3fc',
        theme: 'laundry',
        mapX: 1,
        mapY: 1,
        solids: [
          { x: 0, y: FLOOR_Y, w: LOGICAL_W, h: 40 },
          { x: 0, y: 0, w: 22, h: LOGICAL_H },
          { x: LOGICAL_W - 22, y: 0, w: 22, h: LOGICAL_H },
          { x: 22, y: 0, w: LOGICAL_W - 44, h: 36 },
        ],
        oneWay: [
          { x: 22, y: 168, w: 120, h: 10 },
          { x: 185, y: 248, w: 105, h: 10 },
          { x: 350, y: 248, w: 105, h: 10 },
          { x: 250, y: 162, w: 140, h: 10 },
          { x: 495, y: 170, w: 123, h: 10 },
        ],
        ladders: [
          { x: 148, y: 168, w: 20, h: 154 },
          { x: 468, y: 170, w: 20, h: 152 },
        ],
        oil: [{ x: 190, y: FLOOR_Y - 2, w: 240, h: 4 }],
        spikes: [{ x: 408, y: 238, w: 32, h: 10 }],
        saws: [
          { ax: 215, ay: 294, bx: 215, by: 204, r: 14, speed: 2.4, phase: 0 },
          { ax: 410, ay: 128, bx: 245, by: 128, r: 13, speed: 2.3, phase: 1.5 },
        ],
        steam: [
          { x: 258, y: FLOOR_Y, w: 20, h: 74, period: 2.1, phase: 0.4 },
          { x: 365, y: FLOOR_Y, w: 20, h: 74, period: 2.1, phase: 1.4 },
        ],
        sparks: [],
        guards: [],
        rats: [],
        doors: [
          { id: '4_2', x: 64, y: 168, w: 36, h: 48, targetCabin: 1, targetSpawnX: 558, targetSpawnY: FLOOR_Y, style: 'hatch' },
          { id: '4_3', x: 300, y: FLOOR_Y, w: 34, h: 46, targetCabin: 2, targetSpawnX: 556, targetSpawnY: 214, style: 'vent' },
          { id: '4_7', x: 544, y: FLOOR_Y, w: 34, h: 52, targetCabin: 6, targetSpawnX: 74, targetSpawnY: FLOOR_Y, style: 'door' },
          { id: '4_9', x: 538, y: 170, w: 34, h: 46, targetCabin: 8, targetSpawnX: 76, targetSpawnY: FLOOR_Y, style: 'door' },
        ],
      },

      // ===== 05: РАДИОРУБКА (RADIO ROOM) =====
      {
        num: 5,
        name: '05 РАДИОРУБКА',
        wallBg: '#0f1f1c',
        wallAccent: '#16302a',
        lampColor: '#6ee7b7',
        theme: 'radio',
        mapX: 2,
        mapY: 0,
        solids: [
          { x: 0, y: FLOOR_Y, w: LOGICAL_W, h: 40 },
          { x: 0, y: 0, w: 22, h: LOGICAL_H },
          { x: LOGICAL_W - 22, y: 0, w: 22, h: LOGICAL_H },
          { x: 22, y: 0, w: LOGICAL_W - 44, h: 36 },
          { x: 210, y: 266, w: 46, h: 56 },
          { x: 384, y: 266, w: 46, h: 56 },
        ],
        oneWay: [
          { x: 112, y: 216, w: 80, h: 10 },
          { x: 274, y: 204, w: 94, h: 10 },
          { x: 454, y: 176, w: 164, h: 10 },
        ],
        ladders: [],
        spikes: [
          { x: 262, y: FLOOR_Y - 10, w: 116, h: 10 },
        ],
        saws: [],
        steam: [],
        sparks: [
          { x: 120, y: 214, w: 50, period: 2.0, phase: 0 },
          { x: 288, y: 202, w: 54, period: 2.0, phase: 1.0 },
          { x: 472, y: 174, w: 48, period: 2.2, phase: 0.5 },
        ],
        guards: [{ x: 525, y: FLOOR_Y, minX: 446, maxX: 590, speed: 60, facing: -1, shooter: true, shootTimer: 1.4 }],
        rats: [],
        doors: [
          { id: '5_2', x: 56, y: FLOOR_Y, w: 34, h: 44, targetCabin: 1, targetSpawnX: 556, targetSpawnY: 146, style: 'vent' },
          { id: '5_8', x: 544, y: 176, w: 34, h: 52, targetCabin: 7, targetSpawnX: 74, targetSpawnY: FLOOR_Y, style: 'door' },
          { id: '5_3', x: 544, y: FLOOR_Y, w: 34, h: 42, targetCabin: 2, targetSpawnX: 312, targetSpawnY: 196, style: 'hatch', oneWay: true },
        ],
      },

      // ===== 06: ЛАЗАРЕТ (INFIRMARY) =====
      {
        num: 6,
        name: '06 ЛАЗАРЕТ',
        wallBg: '#162421',
        wallAccent: '#223833',
        lampColor: '#d1fae5',
        theme: 'infirmary',
        mapX: 2,
        mapY: 2,
        solids: [
          { x: 0, y: FLOOR_Y, w: LOGICAL_W, h: 40 },
          { x: 0, y: 0, w: 22, h: LOGICAL_H },
          { x: LOGICAL_W - 22, y: 0, w: 22, h: LOGICAL_H },
          { x: 22, y: 0, w: LOGICAL_W - 44, h: 36 },
        ],
        oneWay: [
          { x: 130, y: 256, w: 96, h: 10 },
          { x: 274, y: 204, w: 112, h: 10 },
          { x: 430, y: 152, w: 188, h: 10 },
          { x: 430, y: 256, w: 96, h: 10 },
        ],
        ladders: [{ x: 392, y: 152, w: 20, h: 170 }],
        spikes: [
          { x: 226, y: FLOOR_Y - 10, w: 46, h: 10 },
          { x: 468, y: 246, w: 32, h: 10 },
        ],
        saws: [{ ax: 156, ay: 180, bx: 356, by: 180, r: 13, speed: 2.6, phase: 0.7 }],
        steam: [],
        sparks: [{ x: 452, y: 150, w: 46, period: 2.1, phase: 0.3 }],
        guards: [
          { x: 330, y: FLOOR_Y, minX: 280, maxX: 520, speed: 78, facing: -1 },
        ],
        rats: [],
        doors: [
          { id: '6_3', x: 56, y: FLOOR_Y, w: 34, h: 52, targetCabin: 2, targetSpawnX: 558, targetSpawnY: FLOOR_Y, style: 'door' },
          { id: '6_7', x: 544, y: FLOOR_Y, w: 34, h: 52, targetCabin: 6, targetSpawnX: 556, targetSpawnY: 168, style: 'hatch' },
          { id: '6_10', x: 544, y: 152, w: 34, h: 52, targetCabin: 9, targetSpawnX: 74, targetSpawnY: FLOOR_Y, style: 'door' },
        ],
      },

      // ===== 07: МАШИННЫЙ ОТСЕК (ENGINE ROOM) =====
      {
        num: 7,
        name: '07 МАШИННЫЙ ОТСЕК',
        wallBg: '#231412',
        wallAccent: '#361c18',
        lampColor: '#fdba74',
        theme: 'engine',
        mapX: 2,
        mapY: 1,
        solids: [
          { x: 0, y: FLOOR_Y, w: LOGICAL_W, h: 40 },
          { x: 0, y: 0, w: 22, h: LOGICAL_H },
          { x: LOGICAL_W - 22, y: 0, w: 22, h: LOGICAL_H },
          { x: 22, y: 0, w: LOGICAL_W - 44, h: 36 },
        ],
        oneWay: [
          { x: 132, y: 268, w: 72, h: 10 },
          { x: 256, y: 220, w: 92, h: 10 },
          { x: 396, y: 268, w: 72, h: 10 },
          { x: 486, y: 168, w: 132, h: 10 },
          { x: 22, y: 174, w: 168, h: 10 },
        ],
        ladders: [{ x: 470, y: 168, w: 20, h: 154 }],
        spikes: [
          { x: 146, y: FLOOR_Y - 10, w: 112, h: 10 },
          { x: 332, y: FLOOR_Y - 10, w: 112, h: 10 },
        ],
        saws: [
          { ax: 210, ay: 142, bx: 420, by: 142, r: 15, speed: 2.9, phase: 0 },
          { ax: 302, ay: 282, bx: 302, by: 170, r: 14, speed: 2.5, phase: 1.4 },
        ],
        steam: [
          { x: 290, y: FLOOR_Y, w: 22, h: 80, period: 2.0, phase: 0 },
        ],
        sparks: [],
        guards: [],
        rats: [],
        doors: [
          { id: '7_4', x: 56, y: FLOOR_Y, w: 34, h: 52, targetCabin: 3, targetSpawnX: 558, targetSpawnY: FLOOR_Y, style: 'door' },
          { id: '7_6', x: 540, y: 168, w: 36, h: 48, targetCabin: 5, targetSpawnX: 556, targetSpawnY: FLOOR_Y, style: 'hatch' },
          { id: '7_9', x: 56, y: 174, w: 34, h: 52, targetCabin: 8, targetSpawnX: 556, targetSpawnY: FLOOR_Y, style: 'door' },
        ],
      },

      // ===== 08: ШТУРМАНСКАЯ (BRIDGE — CONTAINS HIGH-VIS VEST!) =====
      {
        num: 8,
        name: '08 ШТУРМАНСКАЯ',
        wallBg: '#0c1829',
        wallAccent: '#162c47',
        lampColor: '#7dd3fc',
        theme: 'bridge',
        mapX: 3,
        mapY: 0,
        solids: [
          { x: 0, y: FLOOR_Y, w: LOGICAL_W, h: 40 },
          { x: 0, y: 0, w: 22, h: LOGICAL_H },
          { x: LOGICAL_W - 22, y: 0, w: 22, h: LOGICAL_H },
          { x: 22, y: 0, w: LOGICAL_W - 44, h: 36 },
        ],
        oneWay: [
          { x: 132, y: 268, w: 74, h: 10 },
          { x: 244, y: 218, w: 150, h: 10 },
          { x: 428, y: 268, w: 74, h: 10 },
          { x: 266, y: 158, w: 108, h: 10 },
          { x: 462, y: 184, w: 156, h: 10 },
        ],
        ladders: [{ x: 396, y: 158, w: 20, h: 60 }],
        spikes: [
          { x: 212, y: FLOOR_Y - 10, w: 54, h: 10 },
          { x: 374, y: FLOOR_Y - 10, w: 54, h: 10 },
        ],
        saws: [{ ax: 148, ay: 184, bx: 484, by: 184, r: 14, speed: 2.35, phase: 0.4 }],
        steam: [],
        sparks: [{ x: 292, y: 216, w: 50, period: 2.1, phase: 0.9 }],
        guards: [{ x: 320, y: FLOOR_Y, minX: 274, maxX: 364, speed: 55, facing: -1, shooter: true, shootTimer: 1.5 }],
        rats: [],
        item: { kind: 'vest', x: 320, y: 132 },
        doors: [
          { id: '8_5', x: 56, y: FLOOR_Y, w: 34, h: 52, targetCabin: 4, targetSpawnX: 556, targetSpawnY: 176, style: 'door' },
          { id: '8_10', x: 542, y: 184, w: 34, h: 44, targetCabin: 9, targetSpawnX: 74, targetSpawnY: 162, style: 'vent' },
          { id: '8_3', x: 542, y: FLOOR_Y, w: 36, h: 44, targetCabin: 2, targetSpawnX: 312, targetSpawnY: 196, style: 'hatch', oneWay: true },
        ],
      },

      // ===== 09: ИНСТРУМЕНТАЛКА (TOOL LOCKER — CONTAINS HELMET!) =====
      {
        num: 9,
        name: '09 ИНСТРУМЕНТАЛКА',
        wallBg: '#211c13',
        wallAccent: '#332b1c',
        lampColor: '#fef08a',
        theme: 'tools',
        mapX: 3,
        mapY: 1,
        solids: [
          { x: 0, y: FLOOR_Y, w: LOGICAL_W, h: 40 },
          { x: 0, y: 0, w: 22, h: LOGICAL_H },
          { x: LOGICAL_W - 22, y: 0, w: 22, h: LOGICAL_H },
          { x: 22, y: 0, w: LOGICAL_W - 44, h: 36 },
          { x: 296, y: 244, w: 48, h: 78 },
        ],
        oneWay: [
          { x: 118, y: 270, w: 72, h: 10 },
          { x: 198, y: 218, w: 74, h: 10 },
          { x: 368, y: 218, w: 74, h: 10 },
          { x: 450, y: 270, w: 72, h: 10 },
          { x: 256, y: 166, w: 128, h: 10 },
        ],
        ladders: [],
        spikes: [
          { x: 146, y: FLOOR_Y - 10, w: 140, h: 10 },
          { x: 354, y: FLOOR_Y - 10, w: 140, h: 10 },
        ],
        saws: [
          { ax: 158, ay: 234, bx: 158, by: 136, r: 14, speed: 2.8, phase: 0 },
          { ax: 482, ay: 136, bx: 482, by: 234, r: 14, speed: 2.8, phase: 1.3 },
        ],
        steam: [],
        sparks: [{ x: 300, y: 242, w: 40, period: 1.9, phase: 0.5 }],
        guards: [],
        rats: [],
        item: { kind: 'helmet', x: 320, y: 140 },
        doors: [
          { id: '9_4', x: 56, y: FLOOR_Y, w: 34, h: 52, targetCabin: 3, targetSpawnX: 554, targetSpawnY: 170, style: 'door' },
          { id: '9_7', x: 542, y: FLOOR_Y, w: 34, h: 52, targetCabin: 6, targetSpawnX: 74, targetSpawnY: 174, style: 'door' },
        ],
      },

      // ===== 10: КАПИТАНСКАЯ КАЮТА (CAPTAIN'S QUARTERS — CONTAINS WAREHOUSE KEY!) =====
      {
        num: 10,
        name: '10 КАПИТАНСКАЯ',
        wallBg: '#291218',
        wallAccent: '#3d1922',
        lampColor: '#fde047',
        theme: 'captain',
        mapX: 3,
        mapY: 2,
        solids: [
          { x: 0, y: FLOOR_Y, w: LOGICAL_W, h: 40 },
          { x: 0, y: 0, w: 22, h: LOGICAL_H },
          { x: LOGICAL_W - 22, y: 0, w: 22, h: LOGICAL_H },
          { x: 22, y: 0, w: LOGICAL_W - 44, h: 36 },
        ],
        oneWay: [
          { x: 22, y: 162, w: 118, h: 10 },
          { x: 166, y: 268, w: 74, h: 10 },
          { x: 278, y: 214, w: 84, h: 10 },
          { x: 400, y: 268, w: 74, h: 10 },
          { x: 252, y: 160, w: 136, h: 10 },
        ],
        ladders: [{ x: 142, y: 162, w: 20, h: 160 }],
        spikes: [
          { x: 214, y: FLOOR_Y - 10, w: 46, h: 10 },
          { x: 380, y: FLOOR_Y - 10, w: 46, h: 10 },
        ],
        saws: [{ ax: 200, ay: 182, bx: 440, by: 182, r: 14, speed: 2.9, phase: 0.2 }],
        steam: [],
        sparks: [],
        guards: [
          { x: 320, y: FLOOR_Y, minX: 268, maxX: 370, speed: 62, facing: -1, shooter: true, shootTimer: 1.2 },
          { x: 495, y: FLOOR_Y, minX: 438, maxX: 525, speed: 58, facing: -1 },
        ],
        rats: [],
        item: { kind: 'key', x: 320, y: 134 },
        doors: [
          { id: '10_6', x: 56, y: FLOOR_Y, w: 34, h: 52, targetCabin: 5, targetSpawnX: 556, targetSpawnY: 152, style: 'door' },
          { id: '10_8', x: 56, y: 162, w: 34, h: 44, targetCabin: 7, targetSpawnX: 556, targetSpawnY: 184, style: 'vent' },
          { id: '10_1', x: 540, y: FLOOR_Y, w: 34, h: 46, targetCabin: 0, targetSpawnX: 556, targetSpawnY: 182, style: 'vent' },
        ],
      },
    ];
  }

  class Level3ShipMaze {
    cabins;
    currentIdx = 0;
    player;
    visited = new Set([0]);
    discoveredDoors = new Set();

    t = 0;
    bolts = [];
    roomFade = 0;
    doorCooldown = 0;
    /** Entrance of the last cabin reached — the respawn checkpoint inside the ship. */
    checkpoint = { cabin: 0, x: 118, y: FLOOR_Y };

    constructor() {
      this.cabins = buildCabins();
      this.player = createPlayer(118, FLOOR_Y);
      this.fullReset();
    }

    fullReset() {
      this.cabins = buildCabins();
      this.visited = new Set([0]);
      this.discoveredDoors = new Set();
      this.currentIdx = 0;
      this.checkpoint = { cabin: 0, x: 118, y: FLOOR_Y };
      this.respawnInHub();
    }

    /** Returns true when the worker reappears at a cabin entrance instead of the ship start. */
    respawnAtCheckpoint() {
      const cp = this.checkpoint;
      this.currentIdx = cp.cabin;
      this.visited.add(cp.cabin);
      this.bolts = [];
      this.player = createPlayer(cp.x, cp.y);
      this.player.facing = cp.x < LOGICAL_W / 2 ? 1 : -1;
      this.player.invulnT = 0.9;
      this.roomFade = 0.7;
      this.doorCooldown = 0.35;
      return cp.cabin !== 0 || cp.x !== 118 || cp.y !== FLOOR_Y;
    }

    respawnInHub() {
      this.currentIdx = 0;
      this.bolts = [];
      this.player = createPlayer(118, FLOOR_Y);
      this.player.facing = 1;
      this.player.invulnT = 0.85;
      this.roomFade = 0.6;
      this.doorCooldown = 0.25;
    }

    enterCabin(idx, sx, sy, fx) {
      this.currentIdx = idx;
      this.visited.add(idx);
      this.bolts = [];
      this.player.x = sx;
      this.player.y = sy;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.climbing = false;
      this.player.invulnT = 0.45;
      this.roomFade = 1;
      this.doorCooldown = 0.28;
      this.checkpoint = { cabin: idx, x: sx, y: sy };
      sound.sfxDoorOpen();
      fx.floatText(LOGICAL_W / 2, 68, this.cabins[idx].name, '#fef08a', 11);
    }

    update(dt, input, equip, fx) {
      this.t += dt;
      if (this.roomFade > 0)
        this.roomFade = Math.max(0, this.roomFade - dt * 4.5);
      if (this.doorCooldown > 0)
        this.doorCooldown -= dt;

      const cab = this.cabins[this.currentIdx];

      updatePlayerBody(this.player, dt, input, {
        maxSpeed: 156,
        jumpVel: -338,
        gravity: 910,
        solids: cab.solids,
        oneWay: cab.oneWay,
        ladders: cab.ladders,
        oilZones: cab.oil,
        boundsLeft: 22,
        boundsRight: LOGICAL_W - 22,
        boundsTop: 36,
        allowPush: false,
      }, fx);

      let died = false;
      let enterMinigame = false;
      const inv = this.player.invulnT > 0;
      const pBox = playerHitbox(this.player, 3);

      // Collect key item!
      if (cab.item) {
        const k = cab.item.kind;
        const already = (k === 'helmet' && equip.helmet) || (k === 'vest' && equip.vest) || (k === 'key' && equip.key);
        if (!already && Math.hypot(this.player.x - cab.item.x, this.player.y - 13 - cab.item.y) < 22) {
          if (k === 'helmet') {
            equip.helmet = true;
            equip.armorCharge = Math.max(equip.armorCharge, 1);
            fx.floatText(cab.item.x, cab.item.y - 18, '+ КАСКА! (ЗАЩИТА)', '#fde047', 11);
          }
          else if (k === 'vest') {
            equip.vest = true;
            equip.armorCharge = Math.max(equip.armorCharge, 1);
            fx.floatText(cab.item.x, cab.item.y - 18, '+ ЖИЛЕТ! (БРОНЯ)', '#fb923c', 11);
          }
          else {
            equip.key = true;
            fx.floatText(cab.item.x, cab.item.y - 18, '+ КЛЮЧ ОТ СКЛАДА!', '#38bdf8', 11);
          }
          sound.sfxPickup();
          fx.flash('#fef08a', 0.25, 2.2);
          fx.burst(cab.item.x, cab.item.y, 20, ['#fef08a', '#fb923c', '#38bdf8'], 140, 120, 3);
          fx.rumble(0.4, 0.5, 160);
        }
      }

      // Spikes
      if (!inv) {
        for (const sp of cab.spikes) {
          if (rectsOverlap(pBox, { x: sp.x + 2, y: sp.y + 3, w: sp.w - 4, h: sp.h - 3 })) {
            died = true;
          }
        }
      }

      // Sliding saws
      for (const s of cab.saws) {
        const p = 0.5 + 0.5 * Math.sin(this.t * s.speed + s.phase);
        const sx = s.ax + (s.bx - s.ax) * p;
        const sy = s.ay + (s.by - s.ay) * p;
        if (!inv && Math.hypot(this.player.x - sx, this.player.y - 13 - sy) < s.r + 4) {
          died = true;
        }
      }

      // Steam pipes
      for (const st of cab.steam) {
        const cyc = (this.t + st.phase) % st.period;
        const active = cyc < 0.85;
        if (active && Math.random() < 0.35) {
          fx.spawnParticle({
            x: st.x + Math.random() * st.w,
            y: st.y,
            vx: (Math.random() - 0.5) * 18,
            vy: -115 - Math.random() * 40,
            size: 3,
            color: '#e2e8f0',
            alpha: 0.7,
            life: 0.4,
            gravity: -20,
          });
        }
        if (!inv && active && rectsOverlap(pBox, { x: st.x + 2, y: st.y - st.h + 8, w: st.w - 4, h: st.h - 8 })) {
          died = true;
        }
      }

      // Electric arcs
      for (const sp of cab.sparks) {
        const active = (this.t + sp.phase) % sp.period < 0.72;
        if (!inv && active && rectsOverlap(pBox, { x: sp.x + 2, y: sp.y - 6, w: sp.w - 4, h: 10 })) {
          died = true;
        }
      }

      // Deck rats
      for (const r of cab.rats) {
        r.x += r.facing * r.speed * dt;
        if (r.x <= r.minX) {
          r.x = r.minX;
          r.facing = 1;
        }
        else if (r.x >= r.maxX) {
          r.x = r.maxX;
          r.facing = -1;
        }
        if (!inv && rectsOverlap(pBox, { x: r.x - 6, y: r.y - 7, w: 12, h: 7 })) {
          died = true;
        }
      }

      // Smuggler guards + bolt shooters
      for (const gd of cab.guards) {
        gd.x += gd.facing * gd.speed * dt;
        if (gd.x <= gd.minX) {
          gd.x = gd.minX;
          gd.facing = 1;
        }
        else if (gd.x >= gd.maxX) {
          gd.x = gd.maxX;
          gd.facing = -1;
        }
        if (gd.shooter) {
          gd.shootTimer = (gd.shootTimer ?? 1.5) - dt;
          if (gd.shootTimer <= 0 && Math.abs(this.player.y - gd.y) < 90) {
            gd.shootTimer = 1.85;
            const dir = this.player.x >= gd.x ? 1 : -1;
            gd.facing = dir;
            this.bolts.push({ x: gd.x + dir * 10, y: gd.y - 16, vx: dir * 185, life: 2.8 });
            sound.sfxLaser();
          }
        }
        if (!inv && rectsOverlap(pBox, { x: gd.x - 7, y: gd.y - 25, w: 14, h: 25 })) {
          died = true;
        }
      }

      // Bolts
      for (let i = this.bolts.length - 1; i >= 0; i--) {
        const b = this.bolts[i];
        b.x += b.vx * dt;
        b.life -= dt;
        if (!inv && rectsOverlap(pBox, { x: b.x - 5, y: b.y - 3, w: 10, h: 6 })) {
          died = true;
        }
        if (b.life <= 0 || b.x < 22 || b.x > LOGICAL_W - 22) {
          this.bolts.splice(i, 1);
        }
      }

      // Door interactions
      let canInteract = false;
      let interactLabel = '';
      const hasAll = equip.helmet && equip.vest && equip.key;

      if (this.doorCooldown <= 0) {
        for (const d of cab.doors) {
          const doorRect = { x: d.x - 4, y: d.y - d.h, w: d.w + 8, h: d.h + 4 };
          if (rectsOverlap(playerHitbox(this.player, 0), doorRect)) {
            canInteract = true;
            if (d.targetCabin === -1) {
              interactLabel = hasAll ? 'ОТКРЫТЬ ТРЮМ' : 'НУЖНЫ 3 ПРЕДМЕТА';
              if (input.actionPressed) {
                if (hasAll) {
                  enterMinigame = true;
                  sound.sfxDoorOpen();
                  sound.sfxPickup();
                }
                else {
                  sound.sfxLocked();
                  const miss = [];
                  if (!equip.helmet)
                    miss.push('КАСКА');
                  if (!equip.vest)
                    miss.push('ЖИЛЕТ');
                  if (!equip.key)
                    miss.push('КЛЮЧ');
                  fx.floatText(d.x + d.w / 2, d.y - d.h - 14, `НЕТ: ${miss.join(', ')}`, '#f87171', 8);
                }
              }
            }
            else {
              const known = this.discoveredDoors.has(d.id);
              const tag = known ? `КАЮТА ${String(d.targetCabin + 1).padStart(2, '0')}` : 'ДВЕРЬ ??';
              interactLabel = `ВОЙТИ: ${tag}`;
              if (input.actionPressed) {
                this.discoveredDoors.add(d.id);
                // Also mark reverse door if exists
                const rev = this.cabins[d.targetCabin].doors.find((rd) => rd.targetCabin === this.currentIdx);
                if (rev && !d.oneWay)
                  this.discoveredDoors.add(rev.id);
                this.enterCabin(d.targetCabin, d.targetSpawnX, d.targetSpawnY, fx);
                break;
              }
            }
            break;
          }
        }
      }

      const foundCnt = (equip.helmet ? 1 : 0) + (equip.vest ? 1 : 0) + (equip.key ? 1 : 0);
      const obj = hasAll
        ? 'Вернись в 01 ШЛЮЗ и открой дверь ТРЮМА [E]!'
        : `Обыщи 10 кают (${foundCnt}/3): найди КАСКУ, ЖИЛЕТ и КЛЮЧ!`;

      const touchingLadder = cab.ladders.some((l) => Math.abs(this.player.x - (l.x + l.w / 2)) < 22);

      return {
        died,
        enterMinigame,
        canInteract,
        interactLabel,
        cabinName: cab.name,
        objective: obj,
        onLadder: touchingLadder || this.player.climbing,
        visitedCount: this.visited.size,
      };
    }

    draw(ctx, equip) {
      const t = this.t;
      const cab = this.cabins[this.currentIdx];

      // Subtle ship sway feel
      ctx.fillStyle = cab.wallBg;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Riveted bulkhead wall panels
      ctx.fillStyle = cab.wallAccent;
      for (let px = 30; px < LOGICAL_W - 30; px += 76) {
        ctx.fillRect(px, 42, 64, FLOOR_Y - 46);
      }

      // Cabin-specific atmospheric decor!
      this.drawCabinDecor(ctx, cab, t);

      // Big subtle cabin number stencil on back wall
      drawPixelText(ctx, String(cab.num).padStart(2, '0'), LOGICAL_W / 2, 110, 'rgba(255,255,255,0.06)', 42, 'center', '');

      // Overhead swinging ship lamps
      const sway = Math.sin(t * 1.9 + cab.num) * 0.08;
      drawIndustrialLamp(ctx, 175, 36, cab.lampColor, 200, sway, 0.11);
      drawIndustrialLamp(ctx, 465, 36, cab.lampColor, 200, sway, 0.11);

      // Steel hull borders
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 22, LOGICAL_H);
      ctx.fillRect(LOGICAL_W - 22, 0, 22, LOGICAL_H);
      ctx.fillRect(0, 0, LOGICAL_W, 36);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, FLOOR_Y, LOGICAL_W, 38);
      drawHazardStripe(ctx, 22, FLOOR_Y, LOGICAL_W - 44, 6, '#64748b', '#0f172a', 10);

      // Extra solids (stoves, consoles)
      for (let i = 4; i < cab.solids.length; i++) {
        const s = cab.solids[i];
        ctx.fillStyle = '#334155';
        ctx.fillRect(s.x, s.y, s.w, s.h);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(s.x + 1, s.y + 1, s.w - 2, s.h - 2);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(s.x + 6, s.y + 8, s.w - 12, s.h - 16);
      }

      // One-way catwalk / bunk platforms
      for (const ow of cab.oneWay) {
        ctx.fillStyle = cab.theme === 'captain' ? '#78350f' : '#334155';
        ctx.fillRect(ow.x, ow.y, ow.w, ow.h);
        ctx.fillStyle = cab.theme === 'captain' ? '#fbbf24' : '#94a3b8';
        ctx.fillRect(ow.x, ow.y, ow.w, 2);
      }

      // Ladders
      for (const l of cab.ladders) {
        ctx.fillStyle = '#64748b';
        ctx.fillRect(l.x + 2, l.y, 3, l.h);
        ctx.fillRect(l.x + l.w - 5, l.y, 3, l.h);
        ctx.fillStyle = '#cbd5e1';
        for (let ry = l.y + 8; ry < l.y + l.h; ry += 12) {
          ctx.fillRect(l.x + 4, ry, l.w - 8, 2);
        }
      }

      // Oil slicks
      if (cab.oil) {
        for (const oz of cab.oil) {
          ctx.fillStyle = '#090b10';
          ctx.fillRect(oz.x, oz.y, oz.w, 4);
          ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
          ctx.fillRect(oz.x + 6, oz.y + 1, oz.w * 0.4, 1);
        }
      }

      // Doors
      const hasAll = equip.helmet && equip.vest && equip.key;
      for (const d of cab.doors) {
        if (d.style === 'hold') {
          drawBlastDoor(ctx, d.x, d.y - d.h, d.w, d.h, hasAll ? 1 : 0, 'ТРЮМ / СКЛАД', t);
          // 3 physical indicator lights for Helmet, Vest, Key!
          const sy = d.y - d.h - 32;
          this.drawLockDot(ctx, d.x + 8, sy, equip.helmet, '#facc15', 'К');
          this.drawLockDot(ctx, d.x + d.w / 2, sy, equip.vest, '#f97316', 'Ж');
          this.drawLockDot(ctx, d.x + d.w - 8, sy, equip.key, '#38bdf8', '🔑');
        }
        else {
          const dx = d.x;
          const dy = d.y - d.h;
          ctx.fillStyle = d.style === 'vent' ? '#1e293b' : d.style === 'hatch' ? '#3f3f46' : '#292524';
          ctx.fillRect(dx - 2, dy - 2, d.w + 4, d.h + 2);
          ctx.fillStyle = d.style === 'vent' ? '#0f172a' : '#475569';
          ctx.fillRect(dx, dy, d.w, d.h);
          if (d.style === 'vent') {
            ctx.fillStyle = '#334155';
            for (let vy = dy + 5; vy < dy + d.h - 3; vy += 6) {
              ctx.fillRect(dx + 3, vy, d.w - 6, 2);
            }
          }
          else {
            // Brass porthole & wheel handle
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(dx + d.w / 2, dy + 16, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#d97706';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = '#facc15';
            ctx.fillRect(dx + d.w - 8, dy + d.h / 2, 4, 4);
          }
          // Brass plaque showing target cabin ONLY if already discovered (otherwise ?? maze!)
          const known = this.discoveredDoors.has(d.id);
          const label = known ? String(d.targetCabin + 1).padStart(2, '0') + (d.oneWay ? '↓' : '') : '??';
          ctx.fillStyle = '#090a0f';
          ctx.fillRect(dx + 2, dy - 13, d.w - 4, 11);
          ctx.strokeStyle = known ? '#4ade80' : '#f59e0b';
          ctx.lineWidth = 1;
          ctx.strokeRect(dx + 2, dy - 13, d.w - 4, 11);
          drawPixelText(ctx, label, dx + d.w / 2, dy - 7.5, known ? '#86efac' : '#fde047', 7, 'center', '');
        }

        // Prompt [E] when player stands near door
        if (rectsOverlap(playerHitbox(this.player, 0), { x: d.x - 4, y: d.y - d.h, w: d.w + 8, h: d.h + 4 })) {
          drawPixelText(ctx, '[E]', d.x + d.w / 2, d.y - d.h - 20, '#ffffff', 8);
        }
      }

      // Collectible item (Helmet, Vest, or Key)
      if (cab.item) {
        const k = cab.item.kind;
        const already = (k === 'helmet' && equip.helmet) || (k === 'vest' && equip.vest) || (k === 'key' && equip.key);
        if (!already) {
          drawCollectibleItem(ctx, cab.item.x, cab.item.y, k, t);
        }
      }

      // Spikes
      for (const sp of cab.spikes) {
        drawSpikes(ctx, sp.x, sp.y, sp.w, sp.h, 'up', 1);
      }

      // Steam
      for (const st of cab.steam) {
        const cyc = (t + st.phase) % st.period;
        const active = cyc < 0.85;
        const warn = cyc >= st.period - 0.35;
        ctx.fillStyle = warn ? '#ef4444' : '#475569';
        ctx.fillRect(st.x, st.y - 4, st.w, 5);
        if (active) {
          ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
          ctx.fillRect(st.x + 2, st.y - st.h, st.w - 4, st.h);
        }
      }

      // Electric arcs
      for (const sp of cab.sparks) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(sp.x, sp.y, sp.w, 3);
        if ((t + sp.phase) % sp.period < 0.72) {
          ctx.strokeStyle = Math.floor(t * 24) % 2 === 0 ? '#38bdf8' : '#fef08a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(sp.x, sp.y);
          for (let sx = sp.x + 5; sx <= sp.x + sp.w; sx += 6) {
            ctx.lineTo(sx, sp.y - 2 - ((sx + Math.floor(t * 80)) % 7));
          }
          ctx.stroke();
        }
      }

      // Saws with track rail
      for (const s of cab.saws) {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(s.ax, s.ay);
        ctx.lineTo(s.bx, s.by);
        ctx.stroke();
        const p = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
        drawSaw(ctx, s.ax + (s.bx - s.ax) * p, s.ay + (s.by - s.ay) * p, s.r, t);
      }

      // Ship rats
      for (const r of cab.rats) {
        ctx.save();
        ctx.translate(Math.round(r.x), Math.round(r.y));
        ctx.scale(r.facing, 1);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-6, -5, 11, 5);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(3, -6, 4, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(6, -5, 1, 1);
        // Pink tail
        ctx.fillStyle = '#f472b6';
        ctx.fillRect(-11, -3 + Math.sin(t * 16), 5, 1);
        ctx.restore();
      }

      // Smuggler guards
      for (const gd of cab.guards) {
        drawSmuggler(ctx, gd.x, gd.y, gd.facing, t, gd.shooter ? 'shooter' : 'patrol', true);
      }

      // Fired bolts
      for (const b of this.bolts) {
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(Math.round(b.x - 5), Math.round(b.y - 2), 10, 4);
        ctx.fillStyle = '#fff1f2';
        ctx.fillRect(Math.round(b.x - 3), Math.round(b.y - 1), 6, 2);
      }

      // Player worker
      drawWorker(ctx, {
        x: this.player.x,
        y: this.player.y,
        facing: this.player.facing,
        vx: this.player.vx,
        vy: this.player.vy,
        onGround: this.player.onGround,
        pushing: false,
        climbing: this.player.climbing,
        animTime: this.player.animTime,
        helmet: equip.helmet,
        vest: equip.vest,
        armorGlow: equip.armorCharge > 0,
        invulnBlink: this.player.invulnT > 0,
        squashX: this.player.squashX,
        squashY: this.player.squashY,
      });

      // Subtle cabin fade-in
      if (this.roomFade > 0) {
        ctx.fillStyle = `rgba(5, 6, 10, ${this.roomFade * 0.7})`;
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      }

      // Compact bottom-right auto-discovered 10-cabin mini-map schematic!
      this.drawMiniMap(ctx, equip);

      // Subtle bottom tip
      drawPixelText(ctx, `${cab.name} • КАЮТ ОТКРЫТО: ${this.visited.size}/10 • [E] ВОЙТИ В ДВЕРЬ`, 235, 344, '#94a3b8', 7);
    }

    drawLockDot(ctx, x, y, ok, col, glyph) {
      ctx.fillStyle = '#090a0f';
      ctx.fillRect(x - 7, y - 7, 14, 14);
      ctx.strokeStyle = ok ? col : '#475569';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - 7, y - 7, 14, 14);
      if (ok) {
        ctx.fillStyle = col;
        ctx.fillRect(x - 5, y - 5, 10, 10);
        drawPixelText(ctx, '✓', x, y + 0.5, '#090a0f', 8, 'center', '');
      }
      else {
        drawPixelText(ctx, glyph === '🔑' ? 'K' : glyph, x, y + 0.5, '#64748b', 7, 'center', '');
      }
    }

    drawCabinDecor(ctx, cab, t) {
      // Round ship portholes in several cabins showing storm outside
      if (['hub', 'bunks', 'bridge', 'captain'].includes(cab.theme)) {
        const xs = cab.theme === 'bridge' ? [120, 220, 320, 420, 520] : [130, 510];
        for (const px of xs) {
          ctx.fillStyle = '#071324';
          ctx.beginPath();
          ctx.arc(px, 84, cab.theme === 'bridge' ? 22 : 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 3;
          ctx.stroke();
          // Distant storm rain inside porthole
          if (Math.sin(t * 2.5) > 0.96) {
            ctx.fillStyle = 'rgba(226,232,240,0.35)';
            ctx.beginPath();
            ctx.arc(px, 84, 13, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      if (cab.theme === 'hub') {
        drawPixelText(ctx, '◄ КАЮТЫ', 112, 146, 'rgba(254, 240, 138, 0.32)', 7);
        drawPixelText(ctx, 'КАЮТЫ ►', 515, 294, 'rgba(254, 240, 138, 0.32)', 7);
        drawPixelText(ctx, '▲ СКЛАД КОРАБЛЯ', 320, 296, 'rgba(94, 234, 212, 0.25)', 7);
      }
      if (cab.theme === 'radio') {
        // Glowing green oscillating radar screens
        for (const rx of [125, 310, 495]) {
          ctx.fillStyle = '#052e16';
          ctx.fillRect(rx - 22, 110, 44, 24);
          ctx.strokeStyle = '#22c55e';
          ctx.lineWidth = 1;
          ctx.strokeRect(rx - 22, 110, 44, 24);
          ctx.beginPath();
          for (let sx = 0; sx <= 40; sx += 4) {
            const sy = 122 + Math.sin(t * 9 + sx * 0.4 + rx) * 7;
            if (sx === 0)
              ctx.moveTo(rx - 20 + sx, sy);
            else
              ctx.lineTo(rx - 20 + sx, sy);
          }
          ctx.stroke();
        }
      }
      else if (cab.theme === 'infirmary') {
        // Red cross badge
        ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
        ctx.fillRect(306, 72, 28, 10);
        ctx.fillRect(315, 63, 10, 28);
      }
      else if (cab.theme === 'engine') {
        // Giant background pumping pistons / pipes
        const py = Math.sin(t * 5) * 14;
        ctx.fillStyle = '#451a03';
        ctx.fillRect(168, 60, 24, 240);
        ctx.fillRect(448, 60, 24, 240);
        ctx.fillStyle = '#9a3412';
        ctx.fillRect(162, 160 + py, 36, 42);
        ctx.fillRect(442, 160 - py, 36, 42);
      }
      else if (cab.theme === 'captain') {
        // Gold contraband banner & drapes
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(180, 42, 24, 90);
        ctx.fillRect(436, 42, 24, 90);
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(280, 62, 80, 32);
        drawPixelText(ctx, 'КАПИТАН', 320, 78, '#451a03', 8, 'center', '');
      }
      else if (cab.theme === 'tools') {
        // Pegboards with silhouette tools
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(110, 70, 90, 50);
        ctx.fillRect(440, 70, 90, 50);
        ctx.fillStyle = '#57534e';
        for (let tx = 120; tx < 195; tx += 14) {
          ctx.fillRect(tx, 80, 4, 28);
          ctx.fillRect(tx + 330, 80, 4, 28);
        }
      }
      else if (cab.theme === 'laundry') {
        // Spinning drum windows
        for (const lx of [170, 320, 470]) {
          ctx.fillStyle = '#0e7490';
          ctx.beginPath();
          ctx.arc(lx, 294, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      else if (cab.theme === 'galley') {
        // Hanging pots
        for (let gx = 160; gx <= 480; gx += 46) {
          ctx.fillStyle = '#475569';
          ctx.fillRect(gx, 42, 2, 22);
          ctx.beginPath();
          ctx.arc(gx + 1, 68, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    drawMiniMap(ctx, equip) {
      const ox = LOGICAL_W - 118;
      const oy = LOGICAL_H - 52;
      ctx.save();
      ctx.fillStyle = 'rgba(7, 10, 16, 0.85)';
      ctx.fillRect(ox - 5, oy - 5, 114, 48);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.strokeRect(ox - 5, oy - 5, 114, 48);

      // Draw 10 cabin nodes
      for (let i = 0; i < this.cabins.length; i++) {
        const c = this.cabins[i];
        const nx = ox + c.mapX * 27;
        const ny = oy + c.mapY * 14;
        const isCur = i === this.currentIdx;
        const isVis = this.visited.has(i);
        ctx.fillStyle = isCur ? '#facc15' : isVis ? '#334155' : '#111827';
        ctx.fillRect(nx, ny, 22, 10);
        ctx.strokeStyle = isCur ? '#fffbeb' : isVis ? '#64748b' : '#1f2937';
        ctx.strokeRect(nx, ny, 22, 10);

        if (isVis) {
          drawPixelText(ctx, String(c.num).padStart(2, '0'), nx + 11, ny + 5.5, isCur ? '#090a0f' : '#cbd5e1', 6, 'center', '');
          // Dot if uncollected item sits inside visited cabin!
          if (c.item) {
            const got = (c.item.kind === 'helmet' && equip.helmet) ||
              (c.item.kind === 'vest' && equip.vest) ||
              (c.item.kind === 'key' && equip.key);
            if (!got) {
              ctx.fillStyle = '#4ade80';
              ctx.fillRect(nx + 18, ny + 1, 3, 3);
            }
          }
        }
      }
      ctx.restore();
    }
  }

  class Level3ShipMinigame {
    rowsTarget = 5;
    rowsBurned = 0;
    grid;
    player;

    t = 0;
    cranes = [];
    completeDelay = 0;
    floorY = 326;
    railY = 58;
    onStatsRow;
    onStatsPush;

    constructor(onStatsRow, onStatsPush) {
      this.onStatsRow = onStatsRow;
      this.onStatsPush = onStatsPush;
      this.grid = new StackGrid({
        cols: 8,
        maxRows: 6,
        tile: 34,
        originX: 184, // 184 + 272 = 456 (perfectly centered in 640!)
        floorY: this.floorY,
        gravity: 590,
        fallMaxSpeed: 235,
        allowRowBurn: true,
        tntAutoFuse: 3.0,
      });
      this.player = createPlayer(320, this.floorY);
      this.reset();
    }

    reset() {
      this.t = 0;
      this.rowsBurned = 0;
      this.completeDelay = 0;
      this.grid.clear();
      // Pre-seed 4 starter crates so action flows fast from second 1!
      this.grid.placeSettled(0, 0, 'wood');
      this.grid.placeSettled(2, 0, 'gold');
      this.grid.placeSettled(5, 0, 'wood');
      this.grid.placeSettled(7, 0, 'iron');

      this.cranes = [
        { x: 240, targetCol: 1, state: 'moving', timer: 0.4, holding: 'wood', speed: 175 },
      ];
      this.player = createPlayer(320, this.floorY);
      this.player.invulnT = 0.85;
    }

    pickCrateKind() {
      if (this.grid.crates.length > 26 && Math.random() < 0.35)
        return 'tnt';
      const r = Math.random();
      if (r < 0.58)
        return 'wood';
      if (r < 0.84)
        return 'gold';
      return 'iron';
    }

    update(dt, input, fx) {
      this.t += dt;

      if (this.rowsBurned >= this.rowsTarget) {
        this.completeDelay += dt;
        if (this.completeDelay > 0.75) {
          return {
            died: false,
            completed: true,
            rowsBurned: this.rowsTarget,
            rowsTarget: this.rowsTarget,
            objective: 'ПОДЪЁМ НА КРАНЕ!',
          };
        }
        this.grid.update(dt, fx);
        return {
          died: false,
          completed: false,
          rowsBurned: this.rowsTarget,
          rowsTarget: this.rowsTarget,
          objective: '5 РЯДОВ СОЖЖЕНО! ЗАПУСК КРАНА...',
        };
      }

      // Spawn 2nd crane trolley after burning 2 rows for authentic hardcore Stack Attack frenzy!
      if (this.rowsBurned >= 2 && this.cranes.length < 2) {
        this.cranes.push({
          x: 420,
          targetCol: 6,
          state: 'moving',
          timer: 0.6,
          holding: 'gold',
          speed: 190,
        });
        fx.floatText(320, 128, 'ВНИМАНИЕ: 2-Й КРАН!', '#f97316', 11);
        sound.sfxWarningBeep();
      }

      // Update overhead cranes
      for (let ci = 0; ci < this.cranes.length; ci++) {
        const cr = this.cranes[ci];
        const tx = this.grid.colX(cr.targetCol) + this.grid.tile / 2;
        const spd = cr.speed + this.rowsBurned * 16;

        if (cr.state === 'moving') {
          const dx = tx - cr.x;
          if (Math.abs(dx) <= spd * dt) {
            cr.x = tx;
            cr.state = 'telegraph';
            cr.timer = Math.max(0.36, 0.58 - this.rowsBurned * 0.04);
            sound.sfxWarningBeep();
          }
          else {
            cr.x += Math.sign(dx) * spd * dt;
          }
        }
        else if (cr.state === 'telegraph') {
          cr.timer -= dt;
          if (cr.timer <= 0) {
            this.grid.spawnFalling(cr.targetCol, this.railY + 24, cr.holding ?? 'wood', 65 + this.rowsBurned * 8);
            cr.holding = null;
            cr.state = 'cooldown';
            cr.timer = Math.max(0.35, 0.72 - this.rowsBurned * 0.05) + ci * 0.25;
          }
        }
        else {
          cr.timer -= dt;
          if (cr.timer <= 0) {
            if (this.grid.crates.length >= 36) {
              this.grid.purgeTopRow(fx);
              fx.floatText(320, 120, 'СБРОС ЗАВАЛА!', '#f97316', 10);
            }
            cr.holding = this.pickCrateKind();
            let col = this.grid.pickSmartDropColumn(5);
            // Avoid dropping identical column as other crane
            if (this.cranes.length > 1) {
              const other = this.cranes[1 - ci];
              if (col === other.targetCol) {
                col = (col + 3) % this.grid.cols;
              }
            }
            cr.targetCol = col;
            cr.state = 'moving';
          }
        }
      }

      let died = false;
      this.grid.update(dt, fx, {
        onRowBurn: (cnt) => {
          this.rowsBurned = Math.min(this.rowsTarget, this.rowsBurned + cnt);
          this.onStatsRow(cnt);
          fx.floatText(320, 210, `РЯД СОЖЖЁН! ${this.rowsBurned} / ${this.rowsTarget}`, '#4ade80', 13);
          if (this.rowsBurned >= this.rowsTarget) {
            sound.sfxCraneLift();
            fx.flash('#4ade80', 0.45, 1.2);
            fx.floatText(320, 160, 'КРАН ПОДНИМАЕТ НАС!', '#fef08a', 13);
          }
        },
        onCratePushed: () => this.onStatsPush(),
        onTntBlast: (cx, cy, rad) => {
          if (Math.hypot(this.player.x - cx, this.player.y - 13 - cy) < rad * 0.7 && this.player.invulnT <= 0) {
            died = true;
          }
        },
      });

      const res = updatePlayerBody(this.player, dt, input, {
        maxSpeed: 162,
        jumpVel: -312,
        gravity: 910,
        solids: [
          { x: 0, y: this.floorY, w: LOGICAL_W, h: 40 },
          { x: 0, y: 0, w: this.grid.originX, h: LOGICAL_H },
          { x: this.grid.rightX, y: 0, w: LOGICAL_W - this.grid.rightX, h: LOGICAL_H },
        ],
        grid: this.grid,
        gridCb: { onCratePushed: () => this.onStatsPush() },
        boundsLeft: this.grid.originX,
        boundsRight: this.grid.rightX,
        boundsTop: 74,
      }, fx);

      let crushedCrateId;
      if (res.crushedBy) {
        died = true;
        crushedCrateId = res.crushedBy.id;
      }

      return {
        died,
        crushedCrateId,
        completed: false,
        rowsBurned: this.rowsBurned,
        rowsTarget: this.rowsTarget,
        objective: `STACK ATTACK В ТРЮМЕ: сожги ряды ящиков (${this.rowsBurned}/${this.rowsTarget})!`,
      };
    }

    draw(ctx, equip) {
      const t = this.t;

      // Classic green-amber retro Stack Attack homage steel ship hold!
      const bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      bg.addColorStop(0, '#091518');
      bg.addColorStop(0.6, '#102429');
      bg.addColorStop(1, '#081114');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Subtle column grid slots inside hold
      for (let c = 0; c < this.grid.cols; c++) {
        ctx.fillStyle = c % 2 === 0 ? 'rgba(16, 185, 129, 0.035)' : 'rgba(255, 255, 255, 0.015)';
        ctx.fillRect(this.grid.colX(c), this.railY, this.grid.tile, this.floorY - this.railY);
      }

      // Highlight nearly completed bottom row (7/8 crates!) for super juicy readability!
      for (let r = 0; r < 4; r++) {
        let count = 0;
        for (let c = 0; c < this.grid.cols; c++) {
          if (this.grid.getSettledAt(c, r))
            count++;
        }
        if (count === this.grid.cols - 1) {
          const ry = this.grid.rowY(r);
          ctx.fillStyle = `rgba(250, 204, 21, ${0.09 + Math.sin(t * 10) * 0.05})`;
          ctx.fillRect(this.grid.originX, ry, this.grid.arenaWidth, this.grid.tile);
        }
      }

      // Heavy left & right steel hold walls
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, this.grid.originX, LOGICAL_H);
      ctx.fillRect(this.grid.rightX, 0, LOGICAL_W - this.grid.rightX, LOGICAL_H);
      drawHazardStripe(ctx, this.grid.originX - 8, this.railY, 8, this.floorY - this.railY, '#f59e0b', '#0f172a', 8);
      drawHazardStripe(ctx, this.grid.rightX, this.railY, 8, this.floorY - this.railY, '#f59e0b', '#0f172a', 8);

      // Left panel: Hydraulic Crane Lift Gauge (0..5 rows!)
      ctx.fillStyle = '#090e14';
      ctx.fillRect(28, 84, 124, 210);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 84, 124, 210);
      drawPixelText(ctx, 'ТРЮМ КОРАБЛЯ', 90, 102, '#5eead4', 8);
      drawPixelText(ctx, 'СОЖГИ РЯДЫ', 90, 118, '#fef08a', 9);
      for (let i = 0; i < this.rowsTarget; i++) {
        const filled = i < this.rowsBurned;
        const by = 248 - i * 26;
        ctx.fillStyle = filled ? '#22c55e' : '#1e293b';
        ctx.fillRect(46, by, 88, 19);
        ctx.strokeStyle = filled ? '#86efac' : '#475569';
        ctx.strokeRect(46, by, 88, 19);
        drawPixelText(ctx, filled ? `РЯД ${i + 1} ✓` : `РЯД ${i + 1}`, 90, by + 10, filled ? '#052e16' : '#64748b', 7, 'center', '');
      }

      // Right panel: Info + giant lifting chain
      ctx.fillStyle = '#090e14';
      ctx.fillRect(this.grid.rightX + 26, 84, 128, 210);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(this.grid.rightX + 26, 84, 128, 210);
      drawPixelText(ctx, 'КРАН-ЛИФТ', this.grid.rightX + 90, 102, '#fbbf24', 8);
      drawPixelText(ctx, `${this.rowsBurned} / ${this.rowsTarget}`, this.grid.rightX + 90, 134, '#4ade80', 18);
      drawPixelText(ctx, 'ПОЛНЫЙ РЯД =', this.grid.rightX + 90, 174, '#cbd5e1', 7);
      drawPixelText(ctx, '8 ЯЩИКОВ', this.grid.rightX + 90, 188, '#fde047', 8);
      drawPixelText(ctx, 'ТОЛКАЙ ЯЩИКИ', this.grid.rightX + 90, 216, '#94a3b8', 7);
      drawPixelText(ctx, 'ВЛЕВО / ВПРАВО', this.grid.rightX + 90, 230, '#94a3b8', 7);
      drawPixelText(ctx, 'НЕ СТОЙ ПОД', this.grid.rightX + 90, 256, '#f87171', 7);
      drawPixelText(ctx, 'ПАДАЮЩИМ!', this.grid.rightX + 90, 270, '#f87171', 7);

      // Overhead hatch & crane rail
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(this.grid.originX, this.railY - 12, this.grid.arenaWidth, 14);
      drawHazardStripe(ctx, this.grid.originX, this.railY - 8, this.grid.arenaWidth, 5, '#10b981', '#090d12', 8);

      // Glowing furnace floor grate
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, this.floorY, LOGICAL_W, 34);
      drawHazardStripe(ctx, this.grid.originX, this.floorY, this.grid.arenaWidth, 8, '#f59e0b', '#090d12', 8);

      // Lamps
      drawIndustrialLamp(ctx, 250, this.railY, '#a7f3d0', 220, 0, 0.08);
      drawIndustrialLamp(ctx, 390, this.railY, '#fef08a', 220, 0, 0.08);

      // Crane telegraphs
      for (const cr of this.cranes) {
        if (cr.state === 'telegraph') {
          const cx = this.grid.colX(cr.targetCol);
          const h = this.grid.getColumnHeight(cr.targetCol, false);
          const ly = this.grid.rowY(h) + this.grid.tile;
          ctx.fillStyle = Math.floor(t * 20) % 2 === 0 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(250, 204, 21, 0.14)';
          ctx.fillRect(cx + 3, this.railY + 56, this.grid.tile - 6, ly - (this.railY + 56));
          drawPixelText(ctx, '▼', cx + this.grid.tile / 2, ly - 9, '#ef4444', 9);
        }
      }

      // Crates
      this.grid.draw(ctx, t);

      // Crane trolleys
      for (const cr of this.cranes) {
        drawCraneTrolley(ctx, cr.x, this.railY, cr.holding, this.grid.tile, true, t, cr.state === 'telegraph');
      }

      // Player (wearing newly found Helmet + Vest!)
      drawWorker(ctx, {
        x: this.player.x,
        y: this.player.y,
        facing: this.player.facing,
        vx: this.player.vx,
        vy: this.player.vy,
        onGround: this.player.onGround,
        pushing: this.player.pushing,
        animTime: this.player.animTime,
        helmet: equip.helmet,
        vest: equip.vest,
        armorGlow: equip.armorCharge > 0,
        invulnBlink: this.player.invulnT > 0,
        squashX: this.player.squashX,
        squashY: this.player.squashY,
      });

      // Descend giant hook if completed!
      if (this.rowsBurned >= this.rowsTarget) {
        const hy = Math.min(this.player.y - 30, this.completeDelay * 320);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(LOGICAL_W / 2 - 2, 0, 4, hy);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(LOGICAL_W / 2 - 14, hy, 28, 12);
      }
    }
  }

  Object.assign(SA, { Level3ShipMaze, Level3ShipMinigame });
})(window.StackAttack = window.StackAttack || {});
